/*
================================================================================
File: /backend/modules/device-management/controls/control.handler.js
Description: Listens for command events from the frontend via WebSockets and
             triggers the command publishing logic.
================================================================================
*/
const Device = require('../../../models/device.model');
const { publishCommand } = require('./control.publisher');

function initializeControlHandler(io) {
  io.on('connection', (socket) => {
    // Listen for a 'device-command' event from this specific client
    socket.on('device-command', async (command) => {
      console.log('Received device command:', command);

      const { deviceId, control, value } = command;

      if (!deviceId || !control) {
        socket.emit('command-error', { message: 'Invalid command format' });
        return;
      }

      try {
        // Find the device to ensure it belongs to the authenticated user
        const device = await Device.findOne({ 
          deviceId, 
          user: socket.user.id 
        });

        if (!device) {
          socket.emit('command-error', { message: 'Device not found or not authorized' });
          return;
        }

        // Construct the payload to send to the device
        const commandPayload = {
          [control.commandKey]: value
        };
        
        // Call the publisher to send the command via MQTT
        await publishCommand(device.commandTopic, commandPayload);

        // Optional: Send an acknowledgement back to the frontend
        socket.emit('command-ack', { message: 'Command sent successfully' });

      } catch (error) {
        console.error('Error handling device command:', error);
        socket.emit('command-error', { message: 'Failed to send command' });
      }
    });
  });
}

module.exports = initializeControlHandler;
