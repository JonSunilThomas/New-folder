/*
================================================================================
File: /backend/broker.js
Description: A standalone process for the MQTT broker.
             (DEBUG: Re-enabling database connection)
================================================================================
*/
const aedes = require('aedes')();
const tls = require('tls');
const fs = require('fs');
const path = require('path');
// const bcrypt = require('bcryptjs'); // Still commented out
// --- Re-enabled dotenv ---
require('dotenv').config({ path: path.resolve(__dirname, './.env') }); 

// --- Global Crash Handlers (Keep) ---
process.on('uncaughtException', (err, origin) => {
    console.error('\n--- !!! BROKER UNCAUGHT EXCEPTION !!! ---');
    console.error('Error:', err.stack || err); console.error(`Origin: ${origin}`);
    console.error('--- END BROKER UNCAUGHT EXCEPTION ---\n');
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('\n--- !!! BROKER UNHANDLED REJECTION !!! ---');
    console.error('Reason:', reason.stack || reason);
    console.error('--- END BROKER UNHANDLED REJECTION ---\n');
});
// --- End ---


// --- Re-enabled Database Connection ---
const connectDB = require('./config/database'); 
connectDB(); 
// --- End ---

// const Device = require('./models/device.model'); // Still commented out

const options = {
  key: fs.readFileSync(path.join(__dirname, './modules/realtime/mqtt/certs/key.pem')),
  cert: fs.readFileSync(path.join(__dirname, './modules/realtime/mqtt/certs/cert.pem')),
};

// --- Aedes Authentication (DEBUG: Temporarily allow all connections) ---
aedes.authenticate = async (client, username, password, callback) => {
  console.log(`[Broker DEBUG Auth] Allowing connection for user [${username}]`);
  client.id = username || `anon_${client.id}`; // Give a client ID even if none provided
  callback(null, true); // Allow everyone for now
};

// --- Aedes Authorization (DEBUG: Temporarily allow all actions) ---
aedes.authorizePublish = (client, packet, callback) => {
    // console.log(`[Broker DEBUG Auth] Allowing publish for user [${client.id}]`);
    callback(null); // Allow everyone
};
aedes.authorizeSubscribe = (client, sub, callback) => {
    // console.log(`[Broker DEBUG Auth] Allowing subscribe for user [${client.id}]`);
    callback(null, sub); // Allow everyone
};

const server = tls.createServer(options, aedes.handle);
const port = 8883;

server.listen(port, function () {
  console.log(`[Broker Process DEBUG Mode] Secure MQTT broker started on port ${port}`);
  if (process.send) {
      process.send('broker-ready');
  }
});

// Log client errors, but don't crash
aedes.on('clientError', function (client, err) {
  console.error(`[Broker Process DEBUG Mode] MQTT Client Error: Client [${client ? client.id : 'unknown'}] - ${err.message}`);
});

// Log server errors, but don't crash
server.on('error', (err) => {
  console.error('\n--- MQTT SERVER ERROR ---');
  console.error(err.stack || err);
  console.error('-------------------------\n');
});

