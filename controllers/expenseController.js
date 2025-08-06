import Expense from "../models/Expense.js";
import User from "../models/User.js";

// Add new expense
export const addExpense = async (req, res) => {
  try {
    const { amount, category, description } = req.body;
    const userId = req.user.userId;

    // Validation
    if (!amount || !category) {
      return res.status(400).json({
        error: "Amount and category are required",
      });
    }

    if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return res.status(400).json({
        error: "Amount must be a positive number",
      });
    }

    const validCategories = [
      "Food",
      "Transport",
      "Entertainment",
      "Health",
      "Other",
    ];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        error: "Invalid category",
      });
    }

    // Create new expense
    const expense = new Expense({
      userId,
      amount: parseFloat(amount),
      category,
      description: description || "",
      date: new Date(),
    });

    await expense.save();

    res.status(201).json({
      message: "Expense added successfully",
      expense: expense.toJSON(),
    });
  } catch (error) {
    console.error("Add expense error:", error);
    res.status(500).json({
      error: "Internal server error while adding expense",
    });
  }
};

// Get all expenses for user
export const getExpenses = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20, category, startDate, endDate } = req.query;

    // Build query
    let query = { userId };

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Execute query with pagination
    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Expense.countDocuments(query);

    res.json({
      expenses: expenses.map((expense) => expense.toJSON()),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalExpenses: total,
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Get expenses error:", error);
    res.status(500).json({
      error: "Internal server error while fetching expenses",
    });
  }
};

// Delete expense
export const deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const userId = req.user.userId;

    const expense = await Expense.findOne({ _id: expenseId, userId });

    if (!expense) {
      return res.status(404).json({
        error: "Expense not found",
      });
    }

    await Expense.findByIdAndDelete(expenseId);

    res.json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Delete expense error:", error);
    res.status(500).json({
      error: "Internal server error while deleting expense",
    });
  }
};

// Update expense
export const updateExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const { amount, category, description } = req.body;
    const userId = req.user.userId;

    const expense = await Expense.findOne({ _id: expenseId, userId });

    if (!expense) {
      return res.status(404).json({
        error: "Expense not found",
      });
    }

    // Update fields if provided
    if (amount !== undefined) {
      if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        return res.status(400).json({
          error: "Amount must be a positive number",
        });
      }
      expense.amount = parseFloat(amount);
    }

    if (category !== undefined) {
      const validCategories = [
        "Food",
        "Transport",
        "Entertainment",
        "Health",
        "Other",
      ];
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          error: "Invalid category",
        });
      }
      expense.category = category;
    }

    if (description !== undefined) {
      expense.description = description;
    }

    await expense.save();

    res.json({
      message: "Expense updated successfully",
      expense: expense.toJSON(),
    });
  } catch (error) {
    console.error("Update expense error:", error);
    res.status(500).json({
      error: "Internal server error while updating expense",
    });
  }
};
