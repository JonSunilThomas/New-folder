const mqtt = require('mqtt');
const Telemetry = require('../models/telemetry.model');
const Device = require('../models/device.model');
const eventEmitter = require('../utils/eventEmitter');

const initializeDataProcessor = () => {
    // FIX 1: Connection options are now stored in an object.
    const options = {
        // FIX 2: Credentials for the data processor itself are now included.
        // These should be stored in your .env file.
        username: process.env.MQTT_ADMIN_USERNAME,
        password: process.env.MQTT_ADMIN_PASSWORD,
    };

    // FIX 3: The broker URL is now loaded from environment variables for security and flexibility.
    // The protocol should be 'mqtts' for a secure, encrypted connection.
    const client = mqtt.connect(process.env.MQTT_BROKER_URL, options);

    client.on('connect', () => {
        console.log('📊 Data Processor connected securely to MQTT broker');
        // The subscription logic remains the same.
        client.subscribe('devices/+/data', (err) => {
            if (err) {
                console.error('Subscription error:', err);
            }
        });
    });

    // The rest of your code from client.on('message', ...) onwards is excellent and requires no changes.
    // ... (message handler, event listener, and error handler remain the same)

    client.on('message', async (topic, message) => {
        try {
            const deviceId = topic.split('/')[1];
            const payloadData = JSON.parse(message.toString());
            const dataToSave = [];
            const records = Array.isArray(payloadData) ? payloadData : [payloadData];

            records.forEach(record => {
                dataToSave.push({
                    deviceId: deviceId,
                    payload: record,
                    timestamp: record.timestamp ? new Date(record.timestamp) : new Date(),
                });
            });

            if (dataToSave.length > 0) {
                await Telemetry.insertMany(dataToSave);
                console.log(`Saved ${dataToSave.length} record(s) for device ${deviceId}`);
                eventEmitter.emit('new-data', { deviceId, data: records });
            }
        } catch (error) {
            console.error('Error processing MQTT message:', error);
        }
    });

    eventEmitter.on('status-update', async ({ deviceId, status }) => {
        try {
            // Note: Make sure your Device model has a 'status' field.
            await Device.findOneAndUpdate({ deviceId }, { status });
            console.log(`Device ${deviceId} status updated to ${status}`);
        } catch (error) {
            console.error(`Failed to update status for ${deviceId}:`, error);
        }
    });

    client.on('error', (err) => {
        console.error('MQTT client error:', err);
    });
};

module.exports = initializeDataProcessor;
