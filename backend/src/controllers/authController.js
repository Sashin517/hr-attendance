import * as authService from "../services/authService.js";

export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const changePassword = async (req, res, next) => {
  try {
    const updatedUser = await authService.changeUserPassword(
      req.user._id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: "Password changed successfully",
      data: { user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: authService.getUserProfile(req.user),
    },
  });
};