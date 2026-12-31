const APP_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Colombo";

export const getLocalDateString = (date = new Date()) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

export const calculateDurationMinutes = (checkInTime, checkOutTime) => {
  const diffMs = new Date(checkOutTime).getTime() - new Date(checkInTime).getTime();
  if (diffMs <= 0) return 0;
  return Math.max(1, Math.round(diffMs / (1000 * 60)));
};

export const formatMinutesToHours = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
};