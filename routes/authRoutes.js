import express from "express";
import { register, login, getProfile } from "../controllers/authController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  validateRequest,
  registerSchema,
  loginSchema,
} from "../middlewares/validationMiddleware.js";

const router = express.Router();

router.post("/register", validateRequest(registerSchema), register);
router.post("/login", validateRequest(loginSchema), login);

// Protected routes (authentication required)
router.get("/profile", authMiddleware, getProfile);

export default router;
