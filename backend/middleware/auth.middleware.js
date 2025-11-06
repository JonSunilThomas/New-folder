/*
================================================================================
File: /backend/middleware/auth.middleware.js
Description: Middleware to protect routes by verifying JWT.
================================================================================
*/
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      
      // If the user is not found after decoding the token
      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      return next(); // Proceed to the next step
    } catch (error) {
      console.error(error);
      // FIX: Added a 'return' statement to exit the function after sending the response.
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  // This check now correctly handles the case where the 'if' block is skipped entirely.
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };
