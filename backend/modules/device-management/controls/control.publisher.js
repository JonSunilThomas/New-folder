const mqtt = require('mqtt');

let client; // The client is no longer created immediately

const options = {
  username: process.env.MQTT_CONTROL_USERNAME,
  password: process.env.MQTT_CONTROL_PASSWORD,
  rejectUnauthorized: true
};

function initializeMqttPublisher() {
  // --- FINAL DEBUGGING LOG ---
  console.log(`[Publisher] Attempting to connect with user: [${options.username}] and pass: [${options.password}]`);
  // --- END LOG ---

  // Connect to the broker only when this function is called
  client = mqtt.connect('mqtts://8efd95372b1e4eb58c0e7a0eef38c918.s1.eu.hivemq.cloud:8883', options);

  client.on('connect', () => {
    console.log('MQTT Control Publisher connected to secure broker');
  });

  client.on('error', (err) => {
    console.error('MQTT Control Publisher error:', err);
  });
}

function publishCommand(topic, payload) {
  return new Promise((resolve, reject) => {
    if (!client || !client.connected) {
      return reject(new Error('MQTT Publisher is not connected.'));
    }
    const message = JSON.stringify(payload);
    client.publish(topic, message, (err) => {
      if (err) {
        return reject(err);
      }
      resolve();
    });
  });
}

module.exports = { initializeMqttPublisher, publishCommand };

