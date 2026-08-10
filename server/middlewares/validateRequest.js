// middleware/validateRequest.js
import { ZodError } from 'zod';
import AppError from '../utils/appError.js';

// export const validate = (schema) => (req, res, next) => {

//   try {
//     // 🛡️ Safe fallback: If req.body is missing/undefined, treat it as an empty object
//     const bodyToValidate = req.body || {};

//     // Parse and validate the body against the Zod schema
//     // schema.parse(bodyToValidate);
//     req.body = schema.parse(bodyToValidate);
    
//     next();
//   } catch (error) {
//     // Catch formal Zod validation errors
//     if (error instanceof ZodError) {
//       // Zod keeps its array under 'issues'. Grab the first one safely.
//       console.log(error.issues)
//       const firstIssue = error.issues?.[0];

//       if (firstIssue) {
//         // Construct a clean message like: "username: Invalid input: expected string, received undefined"
//         // const fieldName = firstIssue.path.join('.');
//         // const errorMessage = `${fieldName}: ${firstIssue.message}`;
        
//         return next(new AppError(firstIssue.message, 400));
//       }
//     }
    
//     // Pass unexpected code or system execution errors down the line
//     next(error);
//   }
// };


export const validate = (schema) => (req, res, next) => {
  try {
    const bodyToValidate = req.body || {};
    console.log(bodyToValidate)
    req.body = schema.parse(bodyToValidate);
    next();
  } catch (error) {
    // 💡 Safe cross-boundary check: Works even with multiple Zod instances!
    if (error.name === "ZodError" || error.constructor?.name === "ZodError") {
      const firstIssue = error.issues?.[0];
      if (firstIssue) {
        return next(new AppError(firstIssue.message, 400));
      }
    }
    
    next(error);
  }
};