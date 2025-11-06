/*
================================================================================
File: /backend/utils/eventEmitter.js
Description: Creates and exports a single, shared instance of Node.js's
             EventEmitter. This allows for decoupled communication between
             different modules of the application.
================================================================================
*/
const EventEmitter = require('events');

// Create a new class that extends EventEmitter to ensure a singleton instance
class MyEmitter extends EventEmitter {}

// Export a single instance of the emitter for the entire application to use
const eventEmitter = new MyEmitter();

module.exports = eventEmitter;
