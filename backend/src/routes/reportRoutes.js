import express from "express";
import { getMonthlyAttendanceReport } from "../controllers/reportController.js";
import {
  protect,
  authorize,
  requirePasswordChanged,
} from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { monthlyReportQuerySchema } from "../validators/reportValidator.js";

const router = express.Router();

// All reporting routes are strictly restricted to active ADMIN users
router.use(protect, requirePasswordChanged, authorize("ADMIN"));

router.get(
  "/attendance",
  validate(monthlyReportQuerySchema),
  getMonthlyAttendanceReport
);

export default router;