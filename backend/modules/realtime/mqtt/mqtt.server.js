const aedes = require('aedes')();
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const Device = require('../../../models/device.model');

// --- TLS Configuration ---
const options = {
  key: fs.readFileSync(path.join(__dirname, './certs/key.pem')),
  cert: fs.readFileSync(path.join(__dirname, './certs/cert.pem')),
};

// --- Aedes Authentication ---
aedes.authenticate = async (client, username, password, callback) => {
  try {
    // Check for internal services first
    if (username === process.env.MQTT_CONTROL_USERNAME || username === process.env.MQTT_DATA_USERNAME) {
      const expectedPassword = username === process.env.MQTT_CONTROL_USERNAME 
        ? process.env.MQTT_CONTROL_PASSWORD 
        : process.env.MQTT_DATA_PASSWORD;

      if (password.toString() === expectedPassword) {
        client.id = `internal-${username}`;
        return callback(null, true);
      } else {
        return callback(new Error('Authentication failed: Invalid internal credentials'), false);
      }
    }

    // Handle device authentication
    const device = await Device.findOne({ 'credentials.username': username });
    if (!device) {
      return callback(new Error('Auth failed: Device not found'), false);
    }

    const isMatch = await bcrypt.compare(password.toString(), device.credentials.password);
    if (!isMatch) {
      return callback(new Error('Auth failed: Invalid credentials'), false);
    }
    
    client.device = device;
    callback(null, true);

  } catch (error) {
    console.error('CRITICAL ERROR in MQTT Authentication:', error);
    return callback(error, false);
  }
};

// --- Aedes Authorization ---
aedes.authorizePublish = (client, packet, callback) => {
    if (client.id && client.id.startsWith('internal-')) { return callback(null); }
    if (client.device && packet.topic === client.device.telemetryTopic) { return callback(null); }
    callback(new Error('Publish not authorized'));
};
aedes.authorizeSubscribe = (client, sub, callback) => {
    if (client.id && client.id.startsWith('internal-')) { return callback(null, sub); }
    if (client.device && sub.topic === client.device.commandTopic) { return callback(null, sub); }
    callback(new Error('Subscribe not authorized'));
};

const server = tls.createServer(options, aedes.handle);
const port = 8883;

function startMqttServer() {
  server.listen(port, function () {
    console.log(`Secure MQTT server started and listening on port ${port}`);
  });

  // This handler will log authentication failures without crashing
  aedes.on('clientError', function (client, err) {
    console.error(`MQTT Client Error: Client [${client ? client.id : 'unknown'}] - ${err.message}`);
  });
  
  // This handler catches low-level server errors
  server.on('error', (err) => {
    console.error('\n--- MQTT SERVER UNCAUGHT ERROR ---');
    console.error(err.stack || err);
    console.error('This error was caught, and the server will continue running.');
    console.error('--------------------------------\n');
  });

  // --- FINAL FIX: Add an error handler to the Aedes broker instance itself ---
  aedes.on('error', (err) => {
    console.error('\n--- AEDES BROKER ERROR ---');
    console.error('An error occurred within the Aedes broker instance.');
    console.error(err.stack || err);
    console.error('--------------------------\n');
  });
}

module.exports = startMqttServer;

