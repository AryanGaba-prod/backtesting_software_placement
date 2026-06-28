// middleware/verifyRole.js
import AppError from '../utils/appError.js';

export const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if the user's role matches any of the allowed roles passed to the middleware
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden: You do not have permission to perform this action', 403));
    }
    
    next(); // User's role is permitted! Proceed.
  };
};