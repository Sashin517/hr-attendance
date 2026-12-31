"use client";

import React, { useEffect, useState, useCallback } from "react";
import { apiRequest, ApiError } from "@/lib/api";
import { TodayAttendanceData } from "@/types";
import {
  LogIn,
  LogOut,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Calendar,
} from "lucide-react";

function formatTime(iso: string | null) {
  if (!iso) return "In Progress";
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EmployeeDashboardPage() {
  const [data, setData] = useState<TodayAttendanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<
    "check-in" | "check-out" | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchTodayAttendance = useCallback(async () => {
    try {
      const res = await apiRequest<{
        success: boolean;
        data: TodayAttendanceData;
      }>("/attendance/today");
      setData(res.data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load today's attendance."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodayAttendance();
  }, [fetchTodayAttendance]);

  const handleAction = async (type: "check-in" | "check-out") => {
    setError(null);
    setSuccessMsg(null);
    setActionLoading(type);

    try {
      const res = await apiRequest<{ success: boolean; message: string }>(
        `/attendance/${type}`,
        { method: "POST" }
      );
      setSuccessMsg(res.message);
      await fetchTodayAttendance();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : `Failed to ${type.replace("-", " ")}.`
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2.5 text-slate-500 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
        Loading your attendance dashboard...
      </div>
    );
  }

  const isCheckedIn = data?.isCheckedIn ?? false;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Attendance Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Record your daily check-in and check-out sessions.
          </p>
        </div>
        {data?.date && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 shadow-sm w-fit">
            <Calendar className="w-4 h-4 text-indigo-600" />
            {data.date}
          </div>
        )}
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Primary Action Card & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Current Status
              </p>
              <div className="flex items-center gap-2.5 mt-1.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isCheckedIn ? "bg-emerald-500 animate-pulse" : "bg-slate-300"
                  }`}
                />
                <h2 className="text-xl font-bold text-slate-900">
                  {isCheckedIn ? "Checked In" : "Not Checked In"}
                </h2>
              </div>
              {isCheckedIn && data?.activeSession && (
                <p className="text-sm text-slate-500 mt-1">
                  Active session started at{" "}
                  <span className="font-semibold text-slate-800">
                    {formatTime(data.activeSession.checkInTime)}
                  </span>
                </p>
              )}
            </div>

            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold w-fit ${
                isCheckedIn
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              {isCheckedIn ? "Working" : "Off Duty"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => handleAction("check-in")}
              disabled={isCheckedIn || actionLoading !== null}
              className="py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {actionLoading === "check-in" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              Check In
            </button>

            <button
              onClick={() => handleAction("check-out")}
              disabled={!isCheckedIn || actionLoading !== null}
              className="py-3.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {actionLoading === "check-out" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
              Check Out
            </button>
          </div>
        </div>

        {/* Today's Total Hours Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Clock className="w-4 h-4 text-indigo-600" />
              Worked Today
            </div>
            <p className="text-4xl font-bold text-slate-900 mt-3">
              {data?.totalHoursTodayFormatted || "0h 0m"}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              Completed sessions only (server timestamps)
            </p>
          </div>
          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">Sessions today</span>
            <span className="font-semibold text-slate-900">
              {data?.sessions.length ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Today's Sessions List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900 text-sm">
            Today&apos;s Activity
          </h2>
        </div>

        {!data || data.sessions.length === 0 ? (
          <div className="py-12 text-center px-4">
            <Clock className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-slate-700">
              No sessions recorded today yet.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Click &ldquo;Check In&rdquo; above to start your first work session.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.sessions.map((session, index) => (
              <div
                key={session.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 font-semibold text-xs flex items-center justify-center">
                    #{index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-slate-900 font-mono text-xs sm:text-sm">
                      {formatTime(session.checkInTime)} &rarr;{" "}
                      {formatTime(session.checkOutTime)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Session {index + 1}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      session.status === "OPEN"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {session.durationFormatted}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}