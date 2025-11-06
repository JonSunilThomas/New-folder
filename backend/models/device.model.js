/*
================================================================================
File: /backend/models/device.model.js
Description: Defines the Mongoose schema for the 'Device' collection.
             (FIXED: Renamed controls.type to controls.controlType)
================================================================================
*/
const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    trim: true,
  },
  deviceType: {
    type: String,
    required: true,
  },
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'unknown'],
    default: 'unknown',
  },
  telemetryTopic: {
    type: String,
    required: true,
  },
  commandTopic: {
    type: String,
    required: true,
  },
  credentials: {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // Hashed
  },
  schema: [{
    key: { type: String },
    displayName: { type: String },
  }],
  controls: [{
    // --- FIX: Renamed 'type' to 'controlType' ---
    controlType: { type: String, required: true }, // e.g., 'button', 'slider'
    // --- End FIX ---
    label: { type: String },
    commandKey: { type: String },
    // Specific fields for different control types
    min: { type: Number },
    max: { type: Number },
    valueToSend: { type: String }, // For buttons/toggles
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Device', deviceSchema);

