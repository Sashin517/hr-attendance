"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { apiRequest, ApiError } from "@/lib/api";
import { User, MonthlyAttendanceReport } from "@/types";
import {
  FileBarChart2,
  Clock,
  CalendarDays,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

function formatTime(iso: string | null) {
  if (!iso) return "Active";
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ReportsContent() {
  const searchParams = useSearchParams();
  const initialEmployeeId = searchParams.get("employeeId") || "";

  const now = new Date();
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] =
    useState<string>(initialEmployeeId);
  const [selectedMonth, setSelectedMonth] = useState<number>(
    now.getMonth() + 1
  );
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());

  const [report, setReport] = useState<MonthlyAttendanceReport | null>(null);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const res = await apiRequest<{
          success: boolean;
          data: { employees: User[] };
        }>("/employees");
        setEmployees(res.data.employees);

        if (!initialEmployeeId && res.data.employees.length > 0) {
          setSelectedEmployeeId(res.data.employees[0].id);
        }
      } catch (err) {
        setError(
          err instanceof ApiError ? err.message : "Failed to load employees."
        );
      } finally {
        setLoadingEmployees(false);
      }
    };

    loadEmployees();
  }, [initialEmployeeId]);

  useEffect(() => {
    if (!selectedEmployeeId) return;

    const loadReport = async () => {
      setLoadingReport(true);
      setError(null);
      try {
        const res = await apiRequest<{
          success: boolean;
          data: MonthlyAttendanceReport;
        }>(
          `/reports/attendance?employeeId=${selectedEmployeeId}&year=${selectedYear}&month=${selectedMonth}`
        );
        setReport(res.data);
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load attendance report."
        );
        setReport(null);
      } finally {
        setLoadingReport(false);
      }
    };

    loadReport();
  }, [selectedEmployeeId, selectedYear, selectedMonth]);

  const yearOptions = [
    now.getFullYear() - 1,
    now.getFullYear(),
    now.getFullYear() + 1,
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Monthly Attendance Report
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Select an employee and month to review daily sessions and total hours.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Employee
          </label>
          <select
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            disabled={loadingEmployees}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.fullName} ({emp.employeeId})
                {emp.status === "DEACTIVATED" ? " - Deactivated" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Month
          </label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Year
          </label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loadingReport ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 flex items-center justify-center gap-2.5 text-slate-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          Generating report...
        </div>
      ) : report ? (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase">
                <Clock className="w-4 h-4 text-indigo-600" />
                Total Monthly Hours
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {report.summary.totalMonthlyHoursFormatted}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {report.summary.totalMonthlyHoursDecimal} hrs decimal
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase">
                <CalendarDays className="w-4 h-4 text-emerald-600" />
                Days Worked
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {report.summary.totalDaysWorked}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                In {MONTHS[report.period.month - 1]?.label}{" "}
                {report.period.year}
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase">
                <CheckCircle2 className="w-4 h-4 text-amber-600" />
                Total Sessions
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {report.summary.totalSessions}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {report.summary.openSessionsCount > 0
                  ? `${report.summary.openSessionsCount} active session in progress`
                  : "All sessions closed"}
              </p>
            </div>
          </div>

          {/* Daily Breakdown Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 text-sm">
                Daily Breakdown — {report.employee.fullName} (
                {report.employee.employeeId})
              </h2>
            </div>

            {report.dailyBreakdown.length === 0 ? (
              <div className="py-14 text-center px-4">
                <FileBarChart2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-700">
                  No attendance records for this month.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Date</th>
                      <th className="py-3.5 px-5">Sessions</th>
                      <th className="py-3.5 px-5 text-right">Daily Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {report.dailyBreakdown.map((day) => (
                      <tr key={day.date} className="hover:bg-slate-50/70">
                        <td className="py-4 px-5 font-medium text-slate-900 whitespace-nowrap align-top">
                          {day.date}
                        </td>
                        <td className="py-4 px-5">
                          <div className="space-y-1.5">
                            {day.sessions.map((session, idx) => (
                              <div
                                key={session.id}
                                className="flex flex-wrap items-center gap-2 text-xs"
                              >
                                <span className="font-semibold text-slate-500">
                                  #{idx + 1}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                                  {formatTime(session.checkInTime)} &rarr;{" "}
                                  {formatTime(session.checkOutTime)}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full font-medium ${
                                    session.status === "OPEN"
                                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                                      : "text-slate-500"
                                  }`}
                                >
                                  {session.durationFormatted}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right font-semibold text-slate-900 whitespace-nowrap align-top">
                          {day.totalHoursFormatted}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function AdminReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex items-center justify-center gap-2 text-slate-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          Loading reports...
        </div>
      }
    >
      <ReportsContent />
    </Suspense>
  );
}