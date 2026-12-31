import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const monthlyReportQuerySchema = z.object({
  query: z.object({
    employeeId: z
      .string({ required_error: "employeeId query parameter is required" })
      .regex(objectIdRegex, "Invalid employeeId format"),
    year: z.coerce
      .number({ invalid_type_error: "year must be a valid number" })
      .int("year must be an integer")
      .min(2000, "year must be 2000 or later")
      .max(2100, "year must be 2100 or earlier"),
    month: z.coerce
      .number({ invalid_type_error: "month must be a valid number" })
      .int("month must be an integer")
      .min(1, "month must be between 1 and 12")
      .max(12, "month must be between 1 and 12"),
  }),
});