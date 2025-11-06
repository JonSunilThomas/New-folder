/*
================================================================================
File: /backend/modules/core-api/groups/group.routes.js
Description: Defines the API routes for managing device groups.
================================================================================
*/
const express = require('express');
const router = express.Router();
const { 
    getGroups, 
    createGroup, 
    updateGroup, 
    deleteGroup 
} = require('./group.controller');
const { protect } = require('../../../middleware/auth.middleware');

// All routes in this file are protected and require a valid token.

// Routes for getting the list of groups and creating a new one
router.route('/')
  .get(protect, getGroups)
  .post(protect, createGroup);

// Routes for updating and deleting a specific group by its ID
router.route('/:id')
    .put(protect, updateGroup)
    .delete(protect, deleteGroup);

module.exports = router;
