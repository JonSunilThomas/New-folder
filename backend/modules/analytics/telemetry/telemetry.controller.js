/*
================================================================================
File: /backend/modules/analytics/telemetry/telemetry.controller.js
Description: Contains the business logic for fetching historical and latest
             telemetry data, with added debugging logs.
================================================================================
*/
const Telemetry = require('../../../models/telemetry.model');
const Device = require('../../../models/device.model');

// @desc    Get historical telemetry for a specific device using DB ID
// @route   GET /api/telemetry/:id
// @access  Private
const getTelemetry = async (req, res, next) => { // Added next for potential error middleware
  console.log(`[getTelemetry ENTRY] Request received for DB ID: ${req.params.id}, Range: ${req.query.range}, User: ${req.user.id}`);
  try {
    const deviceDbId = req.params.id;
    const { range } = req.query;

    console.log(`[getTelemetry] Verifying device ownership for DB ID: ${deviceDbId}`);
    // Verify device existence and ownership using the database _id
    const device = await Device.findOne({ _id: deviceDbId, user: req.user.id }).lean(); // Use lean if just reading
    if (!device) {
      console.warn(`[getTelemetry WARN] Device with DB ID ${deviceDbId} not found or not authorized for user ${req.user.id}.`);
      return res.status(404).json({ message: 'Device not found or not authorized' });
    }
    console.log(`[getTelemetry] Device found: ${device.deviceId}`);

    // Now use the device's unique string ID for querying telemetry
    const deviceStringId = device.deviceId;

    // Handle 'latest' range request (fetches only 1 record in this function)
    if (range === 'latest') {
      console.log(`[getTelemetry] Fetching latest (1) record for deviceId: ${deviceStringId}`);
      const latestTelemetry = await Telemetry.find({ deviceId: deviceStringId })
        .sort({ timestamp: -1 }) // Sort by device timestamp
        .limit(1)
        .lean();
      console.log(`[getTelemetry] Found ${latestTelemetry.length} latest record(s). Sending response.`);
      return res.json(latestTelemetry);
    }

    // Calculate start time based on range
    let startTime = new Date();
    switch (range) {
      case '1h': startTime.setHours(startTime.getHours() - 1); break;
      case '24h': startTime.setHours(startTime.getHours() - 24); break;
      case '7d': startTime.setDate(startTime.getDate() - 7); break;
      default: startTime.setHours(startTime.getHours() - 24); // Default to 24h
    }
    console.log(`[getTelemetry] Calculated start time for range '${range || 'default (24h)'}': ${startTime.toISOString()}`);

    // Query historical telemetry data
    console.log(`[getTelemetry] Fetching historical data since ${startTime.toISOString()} for deviceId: ${deviceStringId}`);
    const telemetryData = await Telemetry.find({
      deviceId: deviceStringId,
      timestamp: { $gte: startTime },
    }).sort({ timestamp: 'asc' }).lean(); // Added lean
    console.log(`[getTelemetry] Found ${telemetryData.length} historical record(s). Sending response.`);

    res.json(telemetryData);

  } catch (error) {
    console.error('[getTelemetry ERROR] Error fetching telemetry:', error.stack || error);
    // Pass to error handling middleware if using 'next'
    // next(error);
    // Or send a generic error response
    res.status(500).json({ message: 'Server Error' });
  }
};


// @desc    Get latest N telemetry data for a device using deviceId string
// @route   GET /api/telemetry/:deviceId/latest
// @access  Private
const getLatestTelemetry = async (req, res, next) => { // Added next
  const requestedLimit = parseInt(req.query.limit || '10', 10);
  console.log(`[getLatestTelemetry ENTRY] Request received for DeviceID: ${req.params.deviceId}, Limit: ${requestedLimit}, User: ${req.user.id}`);
  try {
    const deviceId = req.params.deviceId;
    const limit = Math.max(1, Math.min(100, requestedLimit)); // Sanitize limit (e.g., 1-100)
    console.log(`[getLatestTelemetry] Sanitized limit: ${limit}`);

    console.log(`[getLatestTelemetry] Verifying device ownership for deviceId: ${deviceId}`);
    // Verify device ownership using the deviceId string
    const device = await Device.findOne({ deviceId: deviceId, user: req.user.id }).lean(); // Use lean
    if (!device) {
      console.warn(`[getLatestTelemetry WARN] Device with ID ${deviceId} not found or not authorized for user ${req.user.id}.`);
      return res.status(404).json({ message: 'Device not found or not authorized' });
    }
    console.log(`[getLatestTelemetry] Device found.`);

    // Fetch latest N records
    console.log(`[getLatestTelemetry] Fetching latest ${limit} record(s) for deviceId: ${deviceId}`);
    const latestData = await Telemetry.find({ deviceId: deviceId })
      .sort({ timestamp: -1 }) // Sort by timestamp descending (newest first)
      .limit(limit)           // Limit to the requested number
      .lean(); // Use .lean() for faster, plain JS objects

    console.log(`[getLatestTelemetry] Found ${latestData.length} latest record(s). Reversing and sending response.`);
    // Reverse the array so the oldest of the latest N comes first
    res.json(latestData.reverse());

  } catch (error) {
    console.error('[getLatestTelemetry ERROR] Error fetching latest telemetry:', error.stack || error);
    // Pass to error handling middleware if using 'next'
    // next(error);
    // Or send a generic error response
    res.status(500).json({ message: 'Server Error' });
  }
};


module.exports = {
  getTelemetry,
  getLatestTelemetry // Ensure both are exported
};

