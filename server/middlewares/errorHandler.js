// middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  console.log(err)
  if (process.env.NODE_ENV === 'production') {
    // Detailed error info for you while coding on localhost
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      stack: err.stack,
      error: err
    });
  } else {
    // Production Mode: Hide system details from real users
    if (err.isOperational) {
      // Trusted operational error (e.g., "Product not found")
      res.status(err.statusCode).json({
        status: 'fail',
        message: err.message
      });
    } else {
      // Unhandled programming bug (Don't leak database errors or code details)
      console.error('💥 CRITICAL ERROR:', err);
      res.status(500).json({
        status: 'error',
        message: 'Something went very wrong on our end!'
      });
    }
  }
};

export default errorHandler;