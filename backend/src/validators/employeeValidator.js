import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const employeeIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, "Invalid employee ID format"),
  }),
});

export const createEmployeeSchema = z.object({
  body: z.object({
    employeeId: z
      .string()
      .trim()
      .min(3, "Employee ID must be at least 3 characters")
      .max(20, "Employee ID cannot exceed 20 characters")
      .optional(),
    fullName: z
      .string({ required_error: "Full name is required" })
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name cannot exceed 100 characters"),
    email: z
      .string({ required_error: "Email is required" })
      .trim()
      .email("Please provide a valid email address"),
    phone: z
      .string({ required_error: "Phone number is required" })
      .trim()
      .min(7, "Phone number must be at least 7 characters")
      .max(20, "Phone number cannot exceed 20 characters"),
    department: z
      .string({ required_error: "Department is required" })
      .trim()
      .min(2, "Department is required")
      .max(60, "Department cannot exceed 60 characters"),
    designation: z
      .string({ required_error: "Designation is required" })
      .trim()
      .min(2, "Designation is required")
      .max(60, "Designation cannot exceed 60 characters"),
  }),
});

export const updateEmployeeSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, "Invalid employee ID format"),
  }),
  body: z
    .object({
      fullName: z
        .string()
        .trim()
        .min(2, "Full name must be at least 2 characters")
        .max(100, "Full name cannot exceed 100 characters")
        .optional(),
      email: z
        .string()
        .trim()
        .email("Please provide a valid email address")
        .optional(),
      phone: z
        .string()
        .trim()
        .min(7, "Phone number must be at least 7 characters")
        .max(20, "Phone number cannot exceed 20 characters")
        .optional(),
      department: z
        .string()
        .trim()
        .min(2, "Department must be at least 2 characters")
        .max(60, "Department cannot exceed 60 characters")
        .optional(),
      designation: z
        .string()
        .trim()
        .min(2, "Designation must be at least 2 characters")
        .max(60, "Designation cannot exceed 60 characters")
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided for update",
    }),
});