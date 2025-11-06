/*
================================================================================
File: /backend/models/telemetry.model.js
Description: Defines the Mongoose schema for the 'Telemetry' collection,
             which stores all incoming IoT data.
             (Final, Stable Version)
================================================================================
*/
const mongoose = require('mongoose');

const telemetrySchema = new mongoose.Schema({
  // The unique identifier of the device that sent this data
  deviceId: {
    type: String,
    required: true,
    index: true, // Crucial index for querying data by device
  },
  // The actual data payload sent by the device
  payload: {
    type: mongoose.Schema.Types.Mixed, // Allows storing any valid JSON structure
    required: true,
  },
  // The timestamp when the device recorded the data (or when received)
  timestamp: {
    type: Date,
    required: true, // Require a timestamp for every record
    index: true, // Crucial index for querying data by time range
  },
});

// Optional: Improve query performance for common device + time range queries
telemetrySchema.index({ deviceId: 1, timestamp: -1 }); // Compound index

// Note: We don't use the default mongoose timestamps ({ timestamps: true }) here
// because the 'timestamp' field represents the device's reading time,
// not the database insertion time.

module.exports = mongoose.model('Telemetry', telemetrySchema);
