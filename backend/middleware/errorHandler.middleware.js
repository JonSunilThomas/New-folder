/*
================================================================================
File: /backend/middleware/errorHandler.middleware.js
Description: A global error handling middleware to catch all unhandled errors
             and send a standardized, user-friendly response.
================================================================================
*/

const errorHandler = (err, req, res, next) => {
  // FIX: Changed the logic to ensure that if the status code is 200 (OK),
  // it defaults to 500 (Internal Server Error) instead.
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode);

  // Log the error for debugging purposes
  console.error(err.stack);

  // Send back a JSON response
  res.json({
    message: err.message,
    // In a production environment, you would not want to send the error stack trace to the client.
    // We can conditionally include it only during development.
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = {
  errorHandler,
};
