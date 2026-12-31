import User from "../models/User.js";
import { verifyToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new AppError("Not authorized. Please log in.", 401));
    }

    const decoded = verifyToken(token);

    // Fetch fresh user from DB to verify current role and active status
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new AppError("User belonging to this token no longer exists.", 401));
    }

    if (user.status !== "ACTIVE") {
      return next(
        new AppError("Your account has been deactivated. Please contact an administrator.", 403)
      );
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Session expired. Please log in again.", 401));
    }
    return next(new AppError("Invalid authentication token.", 401));
  }
};

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new AppError("Access denied. You do not have permission to perform this action.", 403)
      );
    }
    next();
  };
};

export const requirePasswordChanged = (req, res, next) => {
  if (req.user && req.user.mustChangePassword) {
    return next(
      new AppError(
        "You must change your temporary password before accessing this resource.",
        403,
        "PASSWORD_CHANGE_REQUIRED"
      )
    );
  }
  next();
};