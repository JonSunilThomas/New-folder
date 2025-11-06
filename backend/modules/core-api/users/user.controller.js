const asyncHandler = require('express-async-handler');
const User = require('../../../models/user.model');

const getMyProfile = asyncHandler(async (req, res) => {
  // The user object is attached to the request by the 'protect' middleware
  const user = await User.findById(req.user.id).select('-password');
  
  if(user) {
    res.json(user);
  } else {
    res.status(404);
    // This will be caught by the global error handler
    throw new Error('User not found');
  }
});

module.exports = { getMyProfile };

