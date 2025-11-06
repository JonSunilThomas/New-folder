const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('./auth.controller');

// Route for user registration
// Maps POST requests to http://<server_address>/auth/register to the registerUser function
router.post('/register', registerUser);

// Route for user login
// Maps POST requests to http://<server_address>/auth/login to the loginUser function
router.post('/login', loginUser);

module.exports = router;
