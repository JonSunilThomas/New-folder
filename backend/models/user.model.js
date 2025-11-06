/*
================================================================================
File: /backend/models/user.model.js
Description: Defines the Mongoose schema for the 'User' collection.
             (Final, Stable Version)
================================================================================
*/
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // User's chosen username
  username: {
    type: String,
    required: [true, 'Please add a username'],
    unique: true, // Ensure usernames are unique
    trim: true,
  },
  // User's email address
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true, // Ensure emails are unique
    lowercase: true, // Store emails in lowercase for consistency
    trim: true,
    // Basic email format validation using a regular expression
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  // User's password (will be stored as a hash)
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6, // Enforce a minimum password length
  },
}, {
  timestamps: true, // Automatically add createdAt and updatedAt
});

// Note: Password hashing is handled in the controller before saving.

module.exports = mongoose.model('User', userSchema);
