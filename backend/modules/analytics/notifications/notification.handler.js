/*
================================================================================
File: /backend/modules/analytics/notifications/notification.handler.js
Description: Listens for internal alert events (e.g., from the AI service)
             and broadcasts formatted notifications to the appropriate user.
             (Final, Stable Version)
================================================================================
*/
const eventEmitter = require('../../../utils/eventEmitter');
const Device = require('../../../models/device.model');

function initializeNotificationHandler(io) {
  // Listen for the 'anomaly-detected' event (emitted by ai.service.js)
  eventEmitter.on('anomaly-detected', async ({ deviceId, anomalyDetails, timestamp }) => {
    try {
      // Find the device to identify its owner and get its name
      // Only select the 'user' and 'name' fields for efficiency
      const device = await Device.findOne({ deviceId }).select('user name');
      
      if (device && device.user) {
        const userId = device.user.toString();
        // Use the user-defined name if available, otherwise fall back to deviceId
        const deviceName = device.name || deviceId; 

        // Format a user-friendly notification object to send to the frontend
        const notification = {
          id: `alert_${new Date().getTime()}`, // Simple unique ID
          type: 'anomaly', // Or 'recommendation', 'maintenance', etc.
          title: `Anomaly Detected on ${deviceName}`,
          message: anomalyDetails.message || 'An anomaly was detected.', // Use details from AI
          timestamp,
          deviceId, // Include deviceId so the frontend can link to the device page
        };

        // Emit a 'new-alert' event only to the private WebSocket room 
        // belonging to the user who owns the device.
        io.to(userId).emit('new-alert', notification);
        console.log(`[Notification] Sent alert for device ${deviceId} to user ${userId}`);
      } else {
        console.warn(`[Notification] Could not find owner for device ${deviceId} to send alert.`);
      }
    } catch (error) {
      console.error('[Notification] Error handling anomaly notification:', error);
    }
  });

  // You can add more listeners here for other types of AI insights
  // eventEmitter.on('maintenance-predicted', async ({ deviceId, details }) => { ... });
  // eventEmitter.on('efficiency-recommendation', async ({ deviceId, recommendation }) => { ... });

  console.log('[Notification] Handler initialized and listening for alert events');
}

module.exports = initializeNotificationHandler;
