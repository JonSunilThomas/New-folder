/*
================================================================================
File: /backend/modules/device-management/devices/device.routes.js
Description: Defines the API routes for device management.
================================================================================
*/
const express = require('express');
const router = express.Router();
const { 
    registerDevice, 
    getDevices,
    getDeviceById,
    updateDevice,
    deleteDevice,
    updateDeviceSchema,
    addDeviceControl, 
    updateDeviceControl,
    deleteDeviceControl
} = require('./device.controller');
const { protect } = require('../../../middleware/auth.middleware');

// All routes in this file are protected and require a valid token.

// Routes for getting the device list and registering a new device
router.route('/')
  .post(protect, registerDevice)
  .get(protect, getDevices);

// Routes for getting, updating, and deleting a single device by its database ID
router.route('/:id')
  .get(protect, getDeviceById)
  .put(protect, updateDevice)
  .delete(protect, deleteDevice);

// Route for updating a device's data schema
router.route('/:id/schema')
    .patch(protect, updateDeviceSchema);

// Route for adding a new control widget to a specific device
router.route('/:id/controls')
  .post(protect, addDeviceControl);

// Route for updating and deleting a specific control widget on a specific device
router.route('/:id/controls/:controlId')
  .put(protect, updateDeviceControl)
  .delete(protect, deleteDeviceControl);

module.exports = router;
