"use client";

import React from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppShell } from "@/components/AppShell";

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}