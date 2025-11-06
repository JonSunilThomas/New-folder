/*
================================================================================
File: /backend/modules/device-management/devices/device.controller.js
Description: Contains the business logic for device registration, listing, etc.
             (DEBUG: Added logging for addDeviceControl req.body)
================================================================================
*/
const Device = require('../../../models/device.model');
const Group = require('../../../models/group.model');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

// --- registerDevice, getDevices, getDeviceById, updateDevice, deleteDevice, updateDeviceSchema ---
// ... (These functions remain unchanged) ...
// @desc    Register a new device
// @route   POST /api/devices
const registerDevice = async (req, res) => {
  const { deviceType, groupId, name } = req.body;

  if (!deviceType || !groupId) {
    return res.status(400).json({ message: 'Please provide a device type and group' });
  }

  try {
    const group = await Group.findOne({ _id: groupId, user: req.user.id });
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const deviceId = randomUUID();
    const username = `device-${randomUUID()}`;
    const password = randomUUID(); // Plain text password to return to user

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt); // Hashed password to store

    const defaultSchema = [
      { key: 'status', displayName: 'Device Status' }
    ];
    const defaultControls = [
      { controlType: 'button', label: 'Ping Device', commandKey: 'ping', valueToSend: '1' }
    ];

    const device = await Device.create({
      deviceId,
      name: name || `Device ${deviceId.substring(0, 8)}`,
      deviceType,
      group: groupId,
      user: req.user.id,
      telemetryTopic: `devices/${deviceId}/data`,
      commandTopic: `devices/${deviceId}/commands`,
      credentials: {
        username,
        password: hashedPassword,
      },
      schema: defaultSchema,
      controls: defaultControls,
      status: 'unknown',
    });

    res.status(201).json({
      deviceId: device.deviceId,
      telemetryTopic: device.telemetryTopic,
      commandTopic: device.commandTopic,
      credentials: {
        username,
        password, // Return plain text password
      },
      schema: device.schema,
      controls: device.controls
    });

  } catch (error) {
    console.error('Error registering device:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all devices for the authenticated user
// @route   GET /api/devices
const getDevices = async (req, res) => {
    try {
        const devices = await Device.find({ user: req.user.id });
        res.json(devices);
    } catch (error) {
        console.error('Error getting devices:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get a single device by its database ID
// @route   GET /api/devices/:id
const getDeviceById = async (req, res) => {
    try {
        const device = await Device.findOne({ _id: req.params.id, user: req.user.id });

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }
        res.json(device);
    } catch (error) {
        console.error('Error getting device by ID:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update a device's details (e.g., name or group)
// @route   PUT /api/devices/:id
const updateDevice = async (req, res) => {
    try {
        const device = await Device.findOne({ _id: req.params.id, user: req.user.id });

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }

        if (req.body.groupId) {
            const groupExists = await Group.findOne({ _id: req.body.groupId, user: req.user.id });
            if (!groupExists) {
                return res.status(400).json({ message: 'Invalid group selected' });
            }
            device.group = req.body.groupId;
        }

        device.name = req.body.name || device.name;

        const updatedDevice = await device.save();
        res.json(updatedDevice);

    } catch (error) {
        console.error('Error updating device:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete a device
// @route   DELETE /api/devices/:id
const deleteDevice = async (req, res) => {
    try {
        const device = await Device.findOne({ _id: req.params.id, user: req.user.id });

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }

        await device.deleteOne();

        res.json({ message: 'Device removed' });

    } catch (error) {
        console.error('Error deleting device:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update a device's data schema (display names)
// @route   PATCH /api/devices/:id/schema
const updateDeviceSchema = async (req, res) => {
    try {
        const device = await Device.findOne({ _id: req.params.id, user: req.user.id });

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }

        if (!Array.isArray(req.body.schema)) {
             return res.status(400).json({ message: 'Invalid schema format. Expected an array.' });
        }

        device.schema = req.body.schema || device.schema;

        const updatedDevice = await device.save();
        res.json(updatedDevice.schema);

    } catch (error) {
        console.error('Error updating device schema:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};


// --- Control Widget Functions ---

// @desc    Add a control widget to a device
// @route   POST /api/devices/:id/controls
const addDeviceControl = async (req, res) => {
  // --- DEBUG LOG ---
  console.log('[addDeviceControl] Received request body:', req.body);
  // --- END DEBUG LOG ---
    try {
        const device = await Device.findOne({ _id: req.params.id, user: req.user.id });

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }

        // --- Ensure incoming data uses controlType ---
        const { controlType, ...rest } = req.body;
        if (!controlType) {
            console.log('[addDeviceControl] Error: controlType is missing from req.body'); // Added log
            return res.status(400).json({ message: 'Control type is required' });
        }
        const newControl = { controlType, ...rest };
        // --- End ---

        device.controls.push(newControl);
        await device.save();

        res.status(201).json(device.controls);

    } catch (error) {
        console.error('Error adding device control:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update a specific control widget on a device
// @route   PUT /api/devices/:id/controls/:controlId
const updateDeviceControl = async (req, res) => {
    try {
        const device = await Device.findOne({ _id: req.params.id, user: req.user.id });

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }

        const control = device.controls.id(req.params.controlId);
        if (!control) {
            return res.status(404).json({ message: 'Control not found' });
        }

        const { controlType, ...updateData } = req.body; // Exclude controlType from updates
        Object.assign(control, updateData);

        await device.save();

        res.json(device.controls);

    } catch (error) {
        console.error('Error updating device control:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete a specific control widget on a device
// @route   DELETE /api/devices/:id/controls/:controlId
const deleteDeviceControl = async (req, res) => {
    try {
        const device = await Device.findOne({ _id: req.params.id, user: req.user.id });

        if (!device) {
            return res.status(404).json({ message: 'Device not found' });
        }

        const control = device.controls.id(req.params.controlId);
        if (!control) {
            return res.status(404).json({ message: 'Control not found' });
        }

        control.deleteOne();
        await device.save();

        res.json(device.controls);

    } catch (error) {
        console.error('Error deleting device control:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};


module.exports = {
  registerDevice,
  getDevices,
  getDeviceById,
  updateDevice,
  deleteDevice,
  updateDeviceSchema,
  addDeviceControl,
  updateDeviceControl,
  deleteDeviceControl
};

