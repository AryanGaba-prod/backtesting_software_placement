// utils/appError.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    // Determine if the error is an operational error (user typo, bad data) 
    // or a programming error (bug, server crash)
    this.isOperational = true; 

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;