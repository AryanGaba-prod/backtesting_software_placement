import AppError from "../utils/appError.js";
import mongoose from "mongoose";
import User from "../models/User.js"; // Adjust import path according to your project structure

export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return next(new AppError("User ID not provided in request.", 401));
    }

    // Select only 'username', 'email', and 'status' fields
    const user = await User.findById(userId).select(
      "username email status public_id",
    );

    if (!user) {
      return next(new AppError("User not found.", 404));
    }

    return res.status(200).json({
      status: "success",
      data: {
        user: {
          id: user.public_id,
          username: user.username,
          email: user.email,
          status: user.status,
        },
      },
    })
  } catch (error) {
    next(error);
  }
};
