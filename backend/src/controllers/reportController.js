import * as reportService from "../services/reportService.js";

export const getMonthlyAttendanceReport = async (req, res, next) => {
  try {
    const { employeeId, year, month } = req.query;

    const report = await reportService.getMonthlyAttendanceReport({
      employeeId,
      year: Number(year),
      month: Number(month),
    });

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};