import AttendanceSession from "../models/AttendanceSession.js";
import { AppError } from "../utils/AppError.js";
import {
  getLocalDateString,
  calculateDurationMinutes,
  formatMinutesToHours,
} from "../utils/dateUtils.js";

const formatSession = (session) => ({
  id: session._id,
  date: session.date,
  checkInTime: session.checkInTime,
  checkOutTime: session.checkOutTime,
  durationMinutes: session.durationMinutes,
  durationFormatted:
    session.status === "CLOSED"
      ? formatMinutesToHours(session.durationMinutes)
      : "In Progress",
  status: session.status,
});

export const checkInEmployee = async (employeeId) => {
  const existingOpenSession = await AttendanceSession.findOne({
    employee: employeeId,
    status: "OPEN",
  });

  if (existingOpenSession) {
    throw new AppError(
      "You are already checked in. Please check out before starting a new session.",
      400
    );
  }

  const now = new Date();
  const dateString = getLocalDateString(now);

  try {
    const session = await AttendanceSession.create({
      employee: employeeId,
      date: dateString,
      checkInTime: now,
      status: "OPEN",
    });

    return formatSession(session);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(
        "You are already checked in. Please check out before starting a new session.",
        400
      );
    }
    throw error;
  }
};

export const checkOutEmployee = async (employeeId) => {
  const activeSession = await AttendanceSession.findOne({
    employee: employeeId,
    status: "OPEN",
  });

  if (!activeSession) {
    throw new AppError(
      "No active check-in session found. Please check in first.",
      400
    );
  }

  const now = new Date();
  activeSession.checkOutTime = now;
  activeSession.durationMinutes = calculateDurationMinutes(
    activeSession.checkInTime,
    now
  );
  activeSession.status = "CLOSED";

  await activeSession.save();

  return formatSession(activeSession);
};

export const getTodayAttendance = async (employeeId) => {
  const today = getLocalDateString(new Date());

  const [todaySessions, activeSession] = await Promise.all([
    AttendanceSession.find({
      employee: employeeId,
      date: today,
    }).sort({ checkInTime: 1 }),
    AttendanceSession.findOne({
      employee: employeeId,
      status: "OPEN",
    }),
  ]);

  const totalMinutesToday = todaySessions.reduce(
    (sum, session) =>
      session.status === "CLOSED" ? sum + session.durationMinutes : sum,
    0
  );

  return {
    date: today,
    isCheckedIn: Boolean(activeSession),
    activeSession: activeSession ? formatSession(activeSession) : null,
    totalMinutesToday,
    totalHoursTodayFormatted: formatMinutesToHours(totalMinutesToday),
    sessions: todaySessions.map(formatSession),
  };
};

export const getAttendanceHistory = async (employeeId) => {
  const sessions = await AttendanceSession.find({
    employee: employeeId,
  }).sort({ date: -1, checkInTime: 1 });

  const groupedByDate = new Map();

  for (const session of sessions) {
    if (!groupedByDate.has(session.date)) {
      groupedByDate.set(session.date, {
        date: session.date,
        totalMinutes: 0,
        sessions: [],
      });
    }

    const dayEntry = groupedByDate.get(session.date);
    dayEntry.sessions.push(formatSession(session));

    if (session.status === "CLOSED") {
      dayEntry.totalMinutes += session.durationMinutes;
    }
  }

  return Array.from(groupedByDate.values()).map((day) => ({
    ...day,
    totalHoursFormatted: formatMinutesToHours(day.totalMinutes),
  }));
};