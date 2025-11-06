/*
================================================================================
File: /backend/modules/realtime/websocket/websocket.handler.js
Description: Listens for internal events (like 'new-data') and broadcasts
             the information to the appropriate clients via Socket.IO.
================================================================================
*/
const eventEmitter = require('../../../utils/eventEmitter');
const Device = require('../../../models/device.model');

function initializeWebSocketHandler(io) {
  // Listen for the 'new-data' event that is emitted by the MQTT subscriber
  eventEmitter.on('new-data', async ({ deviceId, data }) => {
    try {
      // Find the device in the database to identify its owner
      const device = await Device.findOne({ deviceId }).select('user');
      if (device && device.user) {
        const userId = device.user.toString();

        // Emit a 'live-telemetry' event to the private room of the user who owns the device
        io.to(userId).emit('live-telemetry', { deviceId, data });
        console.log(`Broadcasted live telemetry for device ${deviceId} to user ${userId}`);
      }
    } catch (error) {
      console.error('Error broadcasting telemetry data:', error);
    }
  });

  // You can add more event listeners here for other real-time events, like alerts
  // eventEmitter.on('anomaly-detected', (data) => { ... });
}

module.exports = initializeWebSocketHandler;
