import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01, // Minimum expense amount
    },
    category: {
      type: String,
      required: true,
      enum: ["Food", "Transport", "Entertainment", "Health", "Other"], // Valid categories
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
expenseSchema.index({ userId: 1, date: -1 });

// Static method to get expenses by user and date range
expenseSchema.statics.getExpensesByDateRange = function (
  userId,
  startDate,
  endDate
) {
  return this.find({
    userId,
    date: { $gte: startDate, $lte: endDate },
  }).sort({ date: -1 });
};

// Static method to get expenses by category
expenseSchema.statics.getExpensesByCategory = function (userId, category) {
  return this.find({ userId, category }).sort({ date: -1 });
};

// Instance method to format expense for API response
expenseSchema.methods.toJSON = function () {
  const expense = this.toObject();
  return {
    id: expense._id,
    amount: expense.amount,
    category: expense.category,
    description: expense.description,
    date: expense.date,
    createdAt: expense.createdAt,
  };
};

const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;
