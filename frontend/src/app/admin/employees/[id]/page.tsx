"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiRequest, ApiError } from "@/lib/api";
import { User } from "@/types";
import {
  ArrowLeft,
  Mail,
  Phone,
  Briefcase,
  Building,
  BadgeCheck,
  FileBarChart2,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function EmployeeProfilePage() {
  const params = useParams();
  const employeeId = params?.id as string;

  const [employee, setEmployee] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!employeeId) return;

    const loadProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<{
          success: boolean;
          data: { employee: User };
        }>(`/employees/${employeeId}`);
        setEmployee(res.data.employee);
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load employee profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [employeeId]);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2.5 text-slate-500 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
        Loading employee profile...
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Employees
        </Link>
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || "Employee not found."}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          href="/admin/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Employees
        </Link>

        <Link
          href={`/admin/reports?employeeId=${employee.id}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
        >
          <FileBarChart2 className="w-4 h-4" />
          View Attendance Report
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">
                {employee.fullName}
              </h1>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  employee.status === "ACTIVE"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
              >
                {employee.status === "ACTIVE" ? "Active" : "Deactivated"}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              {employee.designation} &middot; {employee.department}
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono font-semibold text-slate-700">
            {employee.employeeId}
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email Address
              </p>
              <p className="text-sm font-medium text-slate-900 mt-0.5">
                {employee.email}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Phone Number
              </p>
              <p className="text-sm font-medium text-slate-900 mt-0.5">
                {employee.phone || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Building className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Department
              </p>
              <p className="text-sm font-medium text-slate-900 mt-0.5">
                {employee.department}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Briefcase className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Designation
              </p>
              <p className="text-sm font-medium text-slate-900 mt-0.5">
                {employee.designation}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <BadgeCheck className="w-5 h-5 text-slate-400 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Password Status
              </p>
              <p className="text-sm font-medium text-slate-900 mt-0.5">
                {employee.mustChangePassword
                  ? "Pending first-login password change"
                  : "Permanent password set"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}