/*
================================================================================
File: /backend/models/group.model.js
Description: Defines the Mongoose schema for the 'Group' collection.
             (Final, Stable Version)
================================================================================
*/
const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
  // Name of the group (e.g., 'Living Room', 'Office Sensors')
  name: {
    type: String,
    required: [true, 'Please add a group name'],
    trim: true, // Remove leading/trailing whitespace
  },
  // Link to the User who owns this group
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User', // Establishes a relationship with the User model
    index: true, // Index for faster lookups of groups by user
  },
}, {
  timestamps: true, // Automatically add createdAt and updatedAt
});

// Ensure a user cannot have two groups with the same name
// Note: This requires the index on 'user' as well for efficiency
groupSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Group', groupSchema);
