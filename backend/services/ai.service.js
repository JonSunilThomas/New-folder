/*
================================================================================
File: /backend/services/ai.service.js
Description: A dedicated service to handle all communication with external,
             deployed AI models.
================================================================================
*/
const axios = require('axios');
const eventEmitter = require('../utils/eventEmitter');

// This URL would be the secure API endpoint for your deployed anomaly detection model
const ANOMALY_DETECTION_API_URL = 'https://your-ai-model-endpoint.com/predict';

/**
 * Sends a telemetry data point to the anomaly detection model.
 * @param {object} data - The telemetry data object containing deviceId and payload.
 */
async function checkForAnomalies(data) {
  try {
    // In a real-world scenario, you would get the API key from process.env
    // const apiKey = process.env.AI_API_KEY;

    // const response = await axios.post(ANOMALY_DETECTION_API_URL, data, {
    //   headers: { 'Authorization': `Bearer ${apiKey}` }
    // });

    // --- MOCK IMPLEMENTATION FOR DEVELOPMENT ---
    // For now, we will simulate the AI model's response.
    // This mock will flag an anomaly if it sees a 'voltage' key with a value > 100.
    const isAnomaly = data.payload && data.payload.voltage && data.payload.voltage > 100;

    if (isAnomaly) {
      const anomalyDetails = {
        message: `High voltage detected: ${data.payload.voltage}V`,
        value: data.payload.voltage,
        threshold: 100,
      };
      
      console.log(`Anomaly Detected for device ${data.deviceId}:`, anomalyDetails.message);
      // Emit an event that the notification service will listen for
      eventEmitter.emit('anomaly-detected', { 
        deviceId: data.deviceId, 
        anomalyDetails,
        timestamp: new Date()
      });
    }
    // --- END MOCK IMPLEMENTATION ---

  } catch (error) {
    console.error('Error calling AI Service:', error.message);
  }
}

function initializeAiService() {
  // Listen for the 'new-data' event from the MQTT subscriber
  eventEmitter.on('new-data', ({ deviceId, data }) => {
    // The data can be an array, so we process each record
    data.forEach(record => {
      checkForAnomalies(record);
    });
  });

  console.log('AI Service initialized and listening for new data');
}

module.exports = { initializeAiService };
