import express from "express";
import {
  login,
  logout,
  changePassword,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import {
  loginSchema,
  changePasswordSchema,
} from "../validators/authValidator.js";

const router = express.Router();

router.post("/login", validate(loginSchema), login);
router.post("/logout", protect, logout);
router.post(
  "/change-password",
  protect,
  validate(changePasswordSchema),
  changePassword
);
router.get("/me", protect, getMe);

export default router;