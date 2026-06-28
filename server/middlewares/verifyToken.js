// middleware/verifyToken.js
import jwt from 'jsonwebtoken';
import AppError from '../utils/appError.js';

export const verifyToken = (req, res, next) => {
  // 1. Get token from the Authorization header
  const authHeader = req.headers.authorization || req.headers.Authorization;
  
  // Check if header exists and starts with 'Bearer '
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('You are not logged in. Please log in to gain access.', 401));
  }

  // Extract the actual token string
  const token = authHeader.split(' ')[1];

  // 2. Verify the token signature
  jwt.verify(token, process.env.JWT_ACCESS_SECRET, (err, decoded) => {
    if (err) {
      // If the error name is TokenExpiredError, give a clear message so the frontend 
      // knows it is time to hit the /api/auth/refresh endpoint!
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Access token expired', 401));
      }
      return next(new AppError('Invalid token. Authorization denied.', 403));
    }

    // 3. Save the decoded user payload (id, role, etc.) into the request object
    // This makes req.user available to any middleware or controller that runs next!
    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next(); // Pass control to the next function in line
  });
};