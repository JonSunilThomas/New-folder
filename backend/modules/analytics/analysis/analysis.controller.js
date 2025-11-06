/*
================================================================================
File: /backend/modules/analytics/analysis/analysis.controller.js
Description: Contains the business logic for triggering on-demand AI analysis.
================================================================================
*/
const Telemetry = require('../../../models/telemetry.model');
const Device = require('../../../models/device.model');
// We will need to expand the ai.service to handle on-demand requests
// const { getOnDemandAnalysis } = require('../../../services/ai.service');

// @desc    Trigger an on-demand analysis for a device
// @route   POST /api/analysis/:deviceId
// @access  Private
const triggerAnalysis = async (req, res) => {
  try {
    const { deviceId } = req.params;

    // Verify the device exists and belongs to the user
    const device = await Device.findOne({ deviceId, user: req.user.id });
    if (!device) {
      return res.status(404).json({ message: 'Device not found or not authorized' });
    }

    // Fetch the last hour of data for the analysis
    const oneHourAgo = new Date(new Date().getTime() - 60 * 60 * 1000);
    
    // FIX: Changed the query to use the device's 'timestamp' field for accuracy,
    // instead of the database's 'createdAt' field.
    const historicalData = await Telemetry.find({
      deviceId,
      timestamp: { $gte: oneHourAgo },
    }).sort({ timestamp: 'asc' });

    if (historicalData.length === 0) {
        return res.status(400).json({ message: 'Not enough data to perform analysis.' });
    }

    // --- MOCK IMPLEMENTATION FOR DEVELOPMENT ---
    // In a real scenario, you would send this data to your AI service:
    // const analysisResult = await getOnDemandAnalysis(historicalData);
    // res.json(analysisResult);

    // For now, we'll return a mock result.
    const mockAnalysis = {
        summary: `Analysis complete on ${historicalData.length} data points.`,
        recommendation: "Device performance is within normal parameters. Consider reducing polling frequency to save energy.",
    };

    res.json(mockAnalysis);
    // --- END MOCK IMPLEMENTATION ---

  } catch (error) {
    console.error('Error triggering analysis:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  triggerAnalysis,
};
