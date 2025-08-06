import Expense from "../models/Expense.js";
import User from "../models/User.js";

// Helper function to get current week dates
const getCurrentWeekDates = () => {
  const now = new Date();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  return { startOfWeek, endOfWeek };
};

// Helper function to get last week dates
const getLastWeekDates = () => {
  const now = new Date();
  const startOfLastWeek = new Date(
    now.setDate(now.getDate() - now.getDay() - 7)
  );
  startOfLastWeek.setHours(0, 0, 0, 0);

  const endOfLastWeek = new Date(startOfLastWeek);
  endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
  endOfLastWeek.setHours(23, 59, 59, 999);

  return { startOfLastWeek, endOfLastWeek };
};

// Calculate spending trend
const calculateSpendingTrend = (currentWeek, lastWeek) => {
  if (lastWeek === 0) {
    return currentWeek > 0
      ? { trend: "up", percentage: 100 }
      : { trend: "same", percentage: 0 };
  }

  const percentageChange = ((currentWeek - lastWeek) / lastWeek) * 100;

  if (percentageChange > 5) {
    return { trend: "up", percentage: Math.round(percentageChange) };
  } else if (percentageChange < -5) {
    return {
      trend: "down",
      percentage: Math.round(Math.abs(percentageChange)),
    };
  } else {
    return {
      trend: "same",
      percentage: Math.round(Math.abs(percentageChange)),
    };
  }
};

// Calculate consecutive days streak
const calculateStreak = async (userId) => {
  try {
    const expenses = await Expense.find({ userId }).sort({ date: -1 });

    if (expenses.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get unique dates when user added expenses
    const expenseDates = [
      ...new Set(
        expenses.map((expense) => {
          const date = new Date(expense.date);
          date.setHours(0, 0, 0, 0);
          return date.getTime();
        })
      ),
    ].sort((a, b) => b - a);

    // Check consecutive days starting from today
    let currentDate = today.getTime();

    for (let dateTime of expenseDates) {
      if (dateTime === currentDate) {
        streak++;
        currentDate -= 24 * 60 * 60 * 1000; // Go back one day
      } else if (dateTime === currentDate + 24 * 60 * 60 * 1000) {
        // If it's yesterday and we haven't logged today, still count
        streak++;
        currentDate -= 24 * 60 * 60 * 1000;
      } else {
        break; // Streak is broken
      }
    }

    return streak;
  } catch (error) {
    console.error("Calculate streak error:", error);
    return 0;
  }
};

// Get dashboard data
export const getDashboard = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get current week's start and end dates
    const { startOfWeek, endOfWeek } = getCurrentWeekDates();

    // Get this week's expenses
    const weekExpenses = await Expense.getExpensesByDateRange(
      userId,
      startOfWeek,
      endOfWeek
    );

    // Calculate total spending for the week
    const totalWeekSpending = weekExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    // Calculate spending by category
    const categoryTotals = weekExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {});

    // Calculate streak
    const streak = await calculateStreak(userId);

    // Get user's weekly limit
    const user = await User.findById(userId);
    const weeklyLimit = user.weeklyLimit || 0;
    const remainingBudget = weeklyLimit - totalWeekSpending;

    // Get spending trend (compare with last week)
    const lastWeekDates = getLastWeekDates();
    const lastWeekExpenses = await Expense.getExpensesByDateRange(
      userId,
      lastWeekDates.startOfLastWeek,
      lastWeekDates.endOfLastWeek
    );

    const lastWeekSpending = lastWeekExpenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    const spendingTrend = calculateSpendingTrend(
      totalWeekSpending,
      lastWeekSpending
    );

    res.json({
      totalWeekSpending: Math.round(totalWeekSpending * 100) / 100,
      categoryTotals: Object.fromEntries(
        Object.entries(categoryTotals).map(([key, value]) => [
          key,
          Math.round(value * 100) / 100,
        ])
      ),
      streak,
      weeklyLimit,
      remainingBudget: Math.round(remainingBudget * 100) / 100,
      spendingTrend,
      weekSummary: {
        totalExpenses: weekExpenses.length,
        averageExpense:
          weekExpenses.length > 0
            ? Math.round((totalWeekSpending / weekExpenses.length) * 100) / 100
            : 0,
        highestExpense:
          weekExpenses.length > 0
            ? Math.max(...weekExpenses.map((e) => e.amount))
            : 0,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      error: "Internal server error while fetching dashboard data",
    });
  }
};

// Set weekly spending limit
export const setWeeklyLimit = async (req, res) => {
  try {
    const { weeklyLimit } = req.body;
    const userId = req.user.userId;

    // Validation
    if (weeklyLimit === undefined || weeklyLimit === null) {
      return res.status(400).json({
        error: "Weekly limit is required",
      });
    }

    if (isNaN(parseFloat(weeklyLimit)) || parseFloat(weeklyLimit) < 0) {
      return res.status(400).json({
        error: "Weekly limit must be a non-negative number",
      });
    }

    // Update user's weekly limit
    await User.findByIdAndUpdate(
      userId,
      { weeklyLimit: parseFloat(weeklyLimit) },
      { new: true }
    );

    res.json({
      message: "Weekly limit updated successfully",
      weeklyLimit: parseFloat(weeklyLimit),
    });
  } catch (error) {
    console.error("Set weekly limit error:", error);
    res.status(500).json({
      error: "Internal server error while setting weekly limit",
    });
  }
};
