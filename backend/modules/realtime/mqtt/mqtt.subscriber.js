const mqtt = require('mqtt');
const eventEmitter = require('../../../utils/eventEmitter');
const Device = require('../../../models/device.model');
const Telemetry = require('../../../models/telemetry.model');

// --- Ensure a unique Client ID ---
const uniqueClientId = `backend_subscriber_${Date.now()}_${Math.random().toString(16).substr(2, 8)}`;
console.log(`[Subscriber Setup] Using ClientID: ${uniqueClientId}`);

const options = {
  clientId: uniqueClientId, // Use the unique ID
  username: process.env.MQTT_DATA_USERNAME,
  password: process.env.MQTT_DATA_PASSWORD,
  rejectUnauthorized: true,
  // Optional: Increase keepalive slightly if network is unstable, but 60s is usually fine
  // keepalive: 60,
  // Optional: Set clean session flag (true is default, ensures clean state on reconnect)
  // clean: true
};

function initializeMqttSubscriber() {
  console.log(`[Subscriber] Attempting to connect with user: [${options.username}] and pass: [${options.password ? '******' : 'NONE'}]`); // Hide password from logs

  const client = mqtt.connect('mqtts://8efd95372b1e4eb58c0e7a0eef38c918.s1.eu.hivemq.cloud:8883', options);

  // --- STANDARD EVENTS ---
  client.on('connect', (connack) => {
    // connack object contains details about the connection acknowledgment
    console.log(`[Subscriber EVENT] Connected successfully to secure broker. Connack code: ${connack.cmd}, Return code: ${connack.returnCode}`);
    console.log(`[Subscriber] Subscribing to topic pattern 'devices/+/data'...`);
    client.subscribe('devices/+/data', { qos: 1 }, (err, granted) => { // Request QoS 1 for subscription
      if (err) {
        console.error('[Subscriber ERROR] Failed to subscribe:', err);
      } else {
        console.log(`[Subscriber EVENT] Subscription acknowledged. Granted:`, granted); // Log granted details
      }
    });
  });

  client.on('message', async (topic, payload, packet) => {
    // Log details about the received packet itself
    console.log(`[Subscriber DEBUG] Received raw message on topic: ${topic}. QoS: ${packet.qos}, Retain: ${packet.retain}`);
    try {
      // ... (rest of your existing message processing logic with debug logs) ...
        const deviceId = topic.split('/')[1];
        console.log(`[Subscriber DEBUG] Extracted deviceId: ${deviceId}`);
        const data = JSON.parse(payload.toString());
        console.log(`[Subscriber DEBUG] Parsed payload:`, data);

        const device = await Device.findOne({ deviceId });
        console.log(`[Subscriber DEBUG] Found device in DB:`, !!device);
        if (!device) {
           console.warn(`[Subscriber WARN] Device not found in DB for ID: ${deviceId}. Skipping save.`);
           return;
        }

        const records = Array.isArray(data) ? data : [data];
        const dataToSave = records.map(record => ({
          deviceId,
          payload: record,
          timestamp: record.timestamp ? new Date(record.timestamp * 1000) : new Date(),
        }));
        console.log(`[Subscriber DEBUG] Data prepared for saving:`, dataToSave);

        if (dataToSave.length > 0) {
          console.log(`[Subscriber DEBUG] Attempting to insert ${dataToSave.length} records...`);
          await Telemetry.insertMany(dataToSave);
          console.log(`[Subscriber DEBUG] Successfully inserted records.`);
          eventEmitter.emit('new-data', { deviceId, data: records });
        } else {
           console.log(`[Subscriber DEBUG] No data to save.`);
        }
    // --- END existing logic ---
    } catch (error) {
      console.error('[Subscriber ERROR] Error processing MQTT message:', error);
    }
  });

  client.on('error', (err) => {
    // This catches various errors, including connection issues after initial connect
    console.error('[Subscriber EVENT] MQTT Client Error:', err);
    if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
        console.error('[Subscriber ERROR] Cannot reach MQTT broker. Check address/port/network.');
    }
    // Add specific checks for authentication errors if the library provides them
  });

  // --- ADDITIONAL DEBUGGING EVENTS ---

  client.on('reconnect', () => {
    // Fired when the client tries to reconnect after a disconnection
    console.warn('[Subscriber EVENT] Attempting to reconnect...');
  });

  client.on('close', () => {
    // Fired when the connection is closed definitively
    console.warn('[Subscriber EVENT] Connection closed.');
  });

  client.on('offline', () => {
    // Fired when the client goes offline (disconnected and not trying to reconnect)
    console.warn('[Subscriber EVENT] Client is offline.');
  });

  client.on('packetsend', (packet) => {
    // Logs every packet the client sends (PINGREQ, SUBSCRIBE, UNSUBSCRIBE, etc.)
    // Useful to see if subscription requests are actually being sent
    // Can be very verbose!
    // console.log(`[Subscriber PACKET SEND] ${packet.cmd}`, packet);
  });

  client.on('packetreceive', (packet) => {
    // Logs every packet received (CONNACK, SUBACK, PINGRESP, PUBLISH, etc.)
    // Crucial: See if you receive CONNACK, SUBACK but *never* PUBLISH packets
    // Can be very verbose!
    console.log(`[Subscriber PACKET RECEIVE] ${packet.cmd}`, packet);
  });

}

module.exports = { initializeMqttSubscriber };