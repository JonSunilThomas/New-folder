/*
================================================================================
File: /backend/app.js
Description: The main entry point for the backend application.
             Connects to external MQTT broker (HiveMQ Cloud).
================================================================================
*/
console.log("--- EXECUTING UPDATED app.js ---"); // Test log
const dotenv = require('dotenv');
dotenv.config();

// --- Global Crash Handlers (Keep for stability) ---
process.on('unhandledRejection', (reason, promise) => {
  console.error('\n--- !!! UNHANDLED PROMISE REJECTION !!! ---');
  console.error('Timestamp:', new Date().toISOString()); // Add timestamp
  console.error('An unhandled promise rejection was detected. This is a critical error.');
  console.error('Reason:', reason instanceof Error ? reason.stack : reason); // Log full stack if it's an Error object
  console.error('Promise Details:', promise); // Log the promise itself if available
  console.error('--- Forcing exit ---');
  // Consider adding a small delay or attempting a graceful shutdown/logging before exiting
  // setTimeout(() => process.exit(1), 1000); // Example delay
  process.exit(1); // Force exit
});
process.on('uncaughtException', (err, origin) => {
    console.error('\n--- !!! UNCAUGHT EXCEPTION !!! ---');
    console.error('Timestamp:', new Date().toISOString()); // Add timestamp
    console.error('An uncaught exception was detected. This is a critical error.');
    console.error('Error:', err.stack || err); // Log full stack trace
    console.error(`Origin: ${origin}`); // 'uncaughtException' or 'unhandledRejection' (though less common here)
    console.error('Node.js Version:', process.version); // Add Node version
    console.error('--- Forcing exit ---');
    // Consider adding a small delay or attempting a graceful shutdown/logging before exiting
    // setTimeout(() => process.exit(1), 1000); // Example delay
    process.exit(1); // Force exit
});
// --- End ---

// Removed 'fork' as we don't need the child process anymore
// const { fork } = require('child_process');
const path = require('path');
const express = require('express');
const http = require('http');
const cors = require('cors'); // Require cors
const connectDB = require('./config/database');
const { errorHandler } = require('./middleware/errorHandler.middleware');

// --- Require all modules ---
const { initializeMqttSubscriber } = require('./modules/realtime/mqtt/mqtt.subscriber');
const { initializeMqttPublisher } = require('./modules/device-management/controls/control.publisher');
const initializeWebSocketServer = require('./modules/realtime/websocket/websocket.server');
const initializeWebSocketHandler = require('./modules/realtime/websocket/websocket.handler');
const initializeControlHandler = require('./modules/device-management/controls/control.handler');
const { initializeAiService } = require('./services/ai.service');
const initializeNotificationHandler = require('./modules/analytics/notifications/notification.handler');

// --- Connect to the database ---
connectDB();

// --- Fork the Broker Process ---
// --- REMOVED Local Broker Forking ---
console.log('[API Server] Skipping local broker process fork. Will connect to external broker.');
// --- END REMOVED Local Broker Forking ---

// Initialize the Express application
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO Server
const io = initializeWebSocketServer(server);

// --- Initialize services ---
// Initialize WebSocket handling first
initializeWebSocketHandler(io); // Sets up connection handling, auth, event listeners (like 'new-data')
// Initialize other services that might emit events or need setup
initializeAiService();
initializeNotificationHandler(io); // Listens for events to send notifications via WebSocket
initializeControlHandler(io); // Listens for commands from WebSocket

// --- Initialize MQTT clients directly (connecting to external broker) ---
console.log('[API Server] Initializing MQTT clients...');
initializeMqttSubscriber(); // Connects subscriber to external broker
initializeMqttPublisher(); // Connects publisher to external broker
// --- END ---

// Middleware
// --- Explicitly configure CORS ---
app.use(cors({
  origin: 'http://localhost:5173', // Allow only your frontend origin
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'], // Allow common methods
  allowedHeaders: ['Content-Type', 'Authorization'], // Allow necessary headers
}));
// --- End ---
app.use(express.json()); // Parse incoming JSON requests

// --- Mount Routers ---
// Ensure the paths to your route files are correct
app.use('/auth', require('./modules/core-api/auth/auth.routes'));
app.use('/api/users', require('./modules/core-api/users/user.routes'));
app.use('/api/groups', require('./modules/core-api/groups/group.routes'));
app.use('/api/devices', require('./modules/device-management/devices/device.routes'));
app.use('/api/telemetry', require('./modules/analytics/telemetry/telemetry.routes')); // Requires the updated telemetry.routes.js
app.use('/api/analysis', require('./modules/analytics/analysis/analysis.routes'));

// A simple root route
app.get('/', (req, res) => res.send('API is running...'));

// --- Use Global Error Handler ---
// This should be the last middleware
app.use(errorHandler);

// Define the port to run on
const PORT = process.env.PORT || 5000;

// Start the API server
server.listen(PORT, () => console.log(`[API Server] Running on port ${PORT}`));

