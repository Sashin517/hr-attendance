export type UserRole = "ADMIN" | "EMPLOYEE";
export type UserStatus = "ACTIVE" | "DEACTIVATED";

export interface User {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  mustChangePassword: boolean;
  phone: string;
  department: string;
  designation: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AttendanceSession {
  id: string;
  date: string;
  checkInTime: string;
  checkOutTime: string | null;
  durationMinutes: number;
  durationFormatted: string;
  status: "OPEN" | "CLOSED";
}

export interface TodayAttendanceData {
  date: string;
  isCheckedIn: boolean;
  activeSession: AttendanceSession | null;
  totalMinutesToday: number;
  totalHoursTodayFormatted: string;
  sessions: AttendanceSession[];
}

export interface DailyAttendanceGroup {
  date: string;
  totalMinutes: number;
  totalHoursFormatted: string;
  totalHoursDecimal?: number;
  hasOpenSession?: boolean;
  sessions: AttendanceSession[];
}

export interface MonthlyAttendanceReport {
  employee: Pick<
    User,
    "id" | "employeeId" | "fullName" | "email" | "department" | "designation" | "status"
  >;
  period: {
    year: number;
    month: number;
    monthString: string;
  };
  summary: {
    totalDaysWorked: number;
    totalSessions: number;
    openSessionsCount: number;
    totalMonthlyMinutes: number;
    totalMonthlyHoursFormatted: string;
    totalMonthlyHoursDecimal: number;
  };
  dailyBreakdown: DailyAttendanceGroup[];
}