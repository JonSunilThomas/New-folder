    /*
    ================================================================================
    File: /backend/modules/analytics/analysis/analysis.routes.js
    Description: Defines the API routes for triggering on-demand AI analysis.
                (Final, Stable Version)
    ================================================================================
    */
    const express = require('express');
    const router = express.Router();
    const { triggerAnalysis } = require('./analysis.controller');
    const { protect } = require('../../../middleware/auth.middleware');

    // All routes in this file are protected and require a valid token.

    // This route will handle POST requests to /api/analysis/:deviceId
    // It uses the 'protect' middleware to ensure the user is logged in,
    // and then calls the 'triggerAnalysis' function from the controller.
    router.route('/:deviceId').post(protect, triggerAnalysis);

    module.exports = router;
