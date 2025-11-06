/*
================================================================================
File: /backend/modules/analytics/telemetry/telemetry.routes.js
Description: Defines API routes for accessing telemetry data.
             Includes routes for historical ranges and latest N records.
================================================================================
*/
const express = require('express');
const router = express.Router();
// Import both controller functions - Ensure telemetry.controller.js exports both
const { getTelemetry, getLatestTelemetry } = require('./telemetry.controller');
const { protect } = require('../../../middleware/auth.middleware');

// Middleware applied to all routes in this file
router.use(protect); // Ensure user is authenticated

// --- Route for Historical/Range-Based Telemetry ---
// Uses MongoDB ObjectId (:id) passed in the URL
// Example: GET /api/telemetry/60b8d295f1d2a54b3c9a0b1c?range=1h
router.route('/:id').get((req, res, next) => {
    // Optional: Add logging here if needed, but controller is usually better
    console.log(`[Route /:id] HIT - ID: ${req.params.id}, Range: ${req.query.range}`);
    // Pass control to the controller function
    getTelemetry(req, res, next);
});

// --- Route for Latest N Telemetry Records ---
// Uses the string deviceId (:deviceId) passed in the URL
// Example: GET /api/telemetry/3dae50a0-24fe-4690-9b35-d7879a3330fb/latest?limit=10
router.route('/:deviceId/latest').get((req, res, next) => {
    // Optional: Add logging here if needed, but controller is usually better
    console.log(`[Route /:deviceId/latest] HIT - DeviceID: ${req.params.deviceId}, Limit: ${req.query.limit}`);
    // Pass control to the controller function
    getLatestTelemetry(req, res, next);
});


module.exports = router;

