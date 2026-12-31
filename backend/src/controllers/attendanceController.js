import * as attendanceService from "../services/attendanceService.js";

export const checkIn = async (req, res, next) => {
  try {
    const session = await attendanceService.checkInEmployee(req.user._id);
    res.status(201).json({
      success: true,
      message: "Checked in successfully",
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const session = await attendanceService.checkOutEmployee(req.user._id);
    res.status(200).json({
      success: true,
      message: "Checked out successfully",
      data: { session },
    });
  } catch (error) {
    next(error);
  }
};

export const getToday = async (req, res, next) => {
  try {
    const data = await attendanceService.getTodayAttendance(req.user._id);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const history = await attendanceService.getAttendanceHistory(req.user._id);
    res.status(200).json({
      success: true,
      count: history.length,
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};