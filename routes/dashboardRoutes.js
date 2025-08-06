import express from "express";
import {
  getDashboard,
  setWeeklyLimit,
} from "../controllers/dashboardController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  validateRequest,
  weeklyLimitSchema,
} from "../middlewares/validationMiddleware.js";

const router = express.Router();

// All dashboard routes require authentication
router.use(authMiddleware);

// Dashboard routes
router.get("/", getDashboard);
router.put("/weekly-limit", validateRequest(weeklyLimitSchema), setWeeklyLimit);

export default router;
