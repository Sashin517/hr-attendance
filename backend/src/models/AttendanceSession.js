import mongoose from "mongoose";

const attendanceSessionSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Employee reference is required"],
    },
    date: {
      type: String,
      required: [true, "Date string (YYYY-MM-DD) is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"],
    },
    checkInTime: {
      type: Date,
      required: [true, "Check-in timestamp is required"],
    },
    checkOutTime: {
      type: Date,
      default: null,
    },
    durationMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["OPEN", "CLOSED"],
      default: "OPEN",
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast daily & monthly attendance queries per employee
attendanceSessionSchema.index({ employee: 1, date: 1 });

// Partial unique index: guarantees an employee can have at most ONE open session at a time
attendanceSessionSchema.index(
  { employee: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "OPEN" },
  }
);

const AttendanceSession = mongoose.model(
  "AttendanceSession",
  attendanceSessionSchema
);

export default AttendanceSession;