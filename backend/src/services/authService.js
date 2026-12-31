import User from "../models/User.js";
import { generateToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

const formatUserResponse = (user) => ({
  id: user._id,
  employeeId: user.employeeId,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  status: user.status,
  mustChangePassword: user.mustChangePassword,
  phone: user.phone,
  department: user.department,
  designation: user.designation,
});

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  if (user.status !== "ACTIVE") {
    throw new AppError(
      "Your account has been deactivated. Please contact an administrator.",
      403
    );
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password.", 401);
  }

  const token = generateToken(user);

  return {
    token,
    user: formatUserResponse(user),
  };
};

export const changeUserPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError("Current password is incorrect.", 400);
  }

  user.password = newPassword;
  user.mustChangePassword = false;
  await user.save();

  return formatUserResponse(user);
};

export const getUserProfile = (user) => {
  return formatUserResponse(user);
};