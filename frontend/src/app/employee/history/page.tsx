"use client";

import React, { useEffect, useState } from "react";
import { apiRequest, ApiError } from "@/lib/api";
import { DailyAttendanceGroup } from "@/types";
import { CalendarDays, Loader2, AlertCircle } from "lucide-react";

function formatTime(iso: string | null) {
  if (!iso) return "Active";
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EmployeeHistoryPage() {
  const [history, setHistory] = useState<DailyAttendanceGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<{
          success: boolean;
          data: { history: DailyAttendanceGroup[] };
        }>("/attendance/history");
        setHistory(res.data.history);
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load attendance history."
        );
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Attendance History
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Review your past work sessions and daily working hours.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2.5 text-slate-500 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            Loading attendance history...
          </div>
        ) : history.length === 0 ? (
          <div className="py-16 text-center px-4">
            <CalendarDays className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">
              No attendance history found yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Your completed and active work sessions will appear here.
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
                {history.map((day) => (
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
  );
}