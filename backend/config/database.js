const mongoose = require('mongoose');

let isConnected = false; // Flag to track connection status

const connectDB = async () => {
  // Prevent multiple connection attempts
  if (isConnected) {
    console.log('[Database] Already connected.');
    return;
  }

  try {
    console.log('[Database] Attempting to connect...');
    // Attempt to connect to the MongoDB cluster
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    isConnected = true; // Set flag on successful connection

    // Optional: Add listeners for disconnection events after initial connection
    mongoose.connection.on('disconnected', () => {
        console.warn('[Database] MongoDB disconnected.');
        isConnected = false;
        // Optionally attempt to reconnect here
    });
    mongoose.connection.on('error', (err) => {
        console.error('[Database] MongoDB connection error after initial connect:', err);
        isConnected = false;
    });


  } catch (error) {
    // If initial connection fails, log the error and exit the process
    console.error('[Database] Initial connection failed:', error.message);
    // Only exit if the initial connection fails.
    // If it fails later, the 'error' event handler above will log it.
    if (!isConnected) {
        process.exit(1);
    }
  }
};

module.exports = connectDB;
