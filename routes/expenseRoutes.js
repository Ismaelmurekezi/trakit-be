import express from "express";
import {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  validateRequest,
  validateParams,
  expenseSchema,
} from "../middlewares/validationMiddleware.js";
import Joi from "joi";

const router = express.Router();

// All expense routes require authentication
router.use(authMiddleware);

// Query validation schema for getting expenses
const getExpensesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  category: Joi.string()
    .valid("Food", "Transport", "Entertainment", "Health", "Other")
    .optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional(),
});

// Parameter validation schema - Fixed the parameter name
const expenseParamsSchema = Joi.object({
  expenseId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      "string.pattern.base":
        "Invalid expense ID format - must be a valid MongoDB ObjectId",
      "any.required": "Expense ID is required",
    }),
});

router.post("/", validateRequest(expenseSchema), addExpense);
router.get("/", getExpenses);


router.put("/:expenseId", validateParams(expenseParamsSchema), updateExpense);
router.delete(
  "/:expenseId",
  validateParams(expenseParamsSchema),
  deleteExpense
);

export default router;
