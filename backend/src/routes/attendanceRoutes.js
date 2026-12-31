import express from "express";
import {
  checkIn,
  checkOut,
  getToday,
  getHistory,
} from "../controllers/attendanceController.js";
import {
  protect,
  authorize,
  requirePasswordChanged,
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// All self-service attendance routes require an active EMPLOYEE with a permanent password
router.use(protect, requirePasswordChanged, authorize("EMPLOYEE"));

router.post("/check-in", checkIn);
router.post("/check-out", checkOut);
router.get("/today", getToday);
router.get("/history", getHistory);

export default router;