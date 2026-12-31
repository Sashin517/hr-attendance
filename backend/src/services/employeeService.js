import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { generateTemporaryPassword } from "../utils/passwordGenerator.js";

const formatEmployee = (user) => ({
  id: user._id,
  employeeId: user.employeeId,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  department: user.department,
  designation: user.designation,
  role: user.role,
  status: user.status,
  mustChangePassword: user.mustChangePassword,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const generateNextEmployeeId = async () => {
  const employeeCount = await User.countDocuments({ role: "EMPLOYEE" });
  let sequence = employeeCount + 1;

  while (true) {
    const candidate = `EMP-${String(sequence).padStart(3, "0")}`;
    const exists = await User.exists({ employeeId: candidate });
    if (!exists) {
      return candidate;
    }
    sequence += 1;
  }
};

export const createEmployee = async (payload) => {
  const normalizedEmail = payload.email.toLowerCase();

  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    throw new AppError("An account with this email already exists.", 409);
  }

  let employeeId = payload.employeeId
    ? payload.employeeId.toUpperCase()
    : await generateNextEmployeeId();

  const existingEmpId = await User.findOne({ employeeId });
  if (existingEmpId) {
    throw new AppError("An employee with this Employee ID already exists.", 409);
  }

  const temporaryPassword = generateTemporaryPassword(10);

  const employee = await User.create({
    employeeId,
    fullName: payload.fullName,
    email: normalizedEmail,
    password: temporaryPassword,
    role: "EMPLOYEE",
    status: "ACTIVE",
    mustChangePassword: true,
    phone: payload.phone,
    department: payload.department,
    designation: payload.designation,
  });

  return {
    employee: formatEmployee(employee),
    temporaryPassword,
  };
};

export const getEmployees = async ({ search }) => {
  const filter = { role: "EMPLOYEE" };

  if (search && search.trim()) {
    const safeSearch = escapeRegex(search.trim());
    filter.fullName = { $regex: safeSearch, $options: "i" };
  }

  const employees = await User.find(filter).sort({ createdAt: -1 });
  return employees.map(formatEmployee);
};

export const getEmployeeById = async (id) => {
  const employee = await User.findOne({ _id: id, role: "EMPLOYEE" });
  if (!employee) {
    throw new AppError("Employee not found.", 404);
  }
  return formatEmployee(employee);
};

export const updateEmployee = async (id, payload) => {
  const employee = await User.findOne({ _id: id, role: "EMPLOYEE" });
  if (!employee) {
    throw new AppError("Employee not found.", 404);
  }

  if (payload.email) {
    const normalizedEmail = payload.email.toLowerCase();
    if (normalizedEmail !== employee.email) {
      const emailTaken = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });
      if (emailTaken) {
        throw new AppError("Another account is already using this email.", 409);
      }
      employee.email = normalizedEmail;
    }
  }

  if (payload.fullName !== undefined) employee.fullName = payload.fullName;
  if (payload.phone !== undefined) employee.phone = payload.phone;
  if (payload.department !== undefined) employee.department = payload.department;
  if (payload.designation !== undefined) employee.designation = payload.designation;

  await employee.save();
  return formatEmployee(employee);
};

export const deactivateEmployee = async (id) => {
  const employee = await User.findOne({ _id: id, role: "EMPLOYEE" });
  if (!employee) {
    throw new AppError("Employee not found.", 404);
  }

  if (employee.status === "DEACTIVATED") {
    throw new AppError("Employee account is already deactivated.", 400);
  }

  employee.status = "DEACTIVATED";
  await employee.save();

  return formatEmployee(employee);
};