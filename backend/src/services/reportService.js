import User from "../models/User.js";
import AttendanceSession from "../models/AttendanceSession.js";
import { AppError } from "../utils/AppError.js";
import { formatMinutesToHours } from "../utils/dateUtils.js";

export const getMonthlyAttendanceReport = async ({
  employeeId,
  year,
  month,
}) => {
  const employee = await User.findOne({ _id: employeeId, role: "EMPLOYEE" });

  if (!employee) {
    throw new AppError("Employee not found.", 404);
  }

  const paddedMonth = String(month).padStart(2, "0");
  const monthPrefix = `${year}-${paddedMonth}`;

  const sessions = await AttendanceSession.find({
    employee: employee._id,
    date: { $regex: `^${monthPrefix}` },
  }).sort({ date: 1, checkInTime: 1 });

  const dailyMap = new Map();
  let totalMonthlyMinutes = 0;
  let openSessionsCount = 0;

  for (const session of sessions) {
    if (!dailyMap.has(session.date)) {
      dailyMap.set(session.date, {
        date: session.date,
        totalMinutes: 0,
        hasOpenSession: false,
        sessions: [],
      });
    }

    const dayEntry = dailyMap.get(session.date);

    dayEntry.sessions.push({
      id: session._id,
      checkInTime: session.checkInTime,
      checkOutTime: session.checkOutTime,
      durationMinutes: session.durationMinutes,
      durationFormatted:
        session.status === "CLOSED"
          ? formatMinutesToHours(session.durationMinutes)
          : "In Progress",
      status: session.status,
    });

    if (session.status === "CLOSED") {
      dayEntry.totalMinutes += session.durationMinutes;
      totalMonthlyMinutes += session.durationMinutes;
    } else {
      dayEntry.hasOpenSession = true;
      openSessionsCount += 1;
    }
  }

  const dailyBreakdown = Array.from(dailyMap.values()).map((day) => ({
    ...day,
    totalHoursFormatted: formatMinutesToHours(day.totalMinutes),
    totalHoursDecimal: Number((day.totalMinutes / 60).toFixed(2)),
  }));

  return {
    employee: {
      id: employee._id,
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      status: employee.status,
    },
    period: {
      year: Number(year),
      month: Number(month),
      monthString: monthPrefix,
    },
    summary: {
      totalDaysWorked: dailyBreakdown.length,
      totalSessions: sessions.length,
      openSessionsCount,
      totalMonthlyMinutes,
      totalMonthlyHoursFormatted: formatMinutesToHours(totalMonthlyMinutes),
      totalMonthlyHoursDecimal: Number((totalMonthlyMinutes / 60).toFixed(2)),
    },
    dailyBreakdown,
  };
};