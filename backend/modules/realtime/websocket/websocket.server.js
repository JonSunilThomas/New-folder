/*
================================================================================
File: /backend/modules/realtime/websocket/websocket.server.js
Description: Initializes the Socket.IO server, attaches it to the main HTTP
             server, and sets up authentication and CORS middleware.
             (FIXED: Added correct CORS configuration for Socket.IO)
================================================================================
*/
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../../../models/user.model');

function initializeWebSocketServer(httpServer) {
  const io = new Server(httpServer, {
    // --- FIX: CORS Configuration specifically for Socket.IO ---
    cors: {
      origin: "http://localhost:5173", // URL of your frontend app
      methods: ["GET", "POST"] // Allowed HTTP methods for CORS requests (usually needed for polling fallback)
      // credentials: true // Uncomment if you need to send cookies or auth headers via WebSocket
    }
    // --- End FIX ---
  });

  // --- Socket.IO Authentication Middleware ---
  io.use(async (socket, next) => {
    // Get the token from the handshake auth object (sent by the client)
    const token = socket.handshake.auth.token;

    if (!token) {
      console.error('[WebSocket Auth] Error: No token provided');
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      // Verify the token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // Find the user associated with the token
      const user = await User.findById(decoded.id);

      if (!user) {
        console.error('[WebSocket Auth] Error: User not found for token');
        return next(new Error('Authentication error: User not found'));
      }

      // Attach the user object to the socket for use in event handlers
      socket.user = user;
      next(); // Proceed with the connection

    } catch (err) {
      console.error('[WebSocket Auth] Error: Invalid token', err.message);
      return next(new Error('Authentication error: Invalid token'));
    }
  });


  io.on('connection', (socket) => {
    console.log(`[WebSocket] Client Connected: \x1b[32m${socket.id}\x1b[0m, User: ${socket.user.username}`);

    // Join a room named after the user's ID
    // This allows sending targeted messages to specific users
    socket.join(socket.user.id.toString());

    socket.on('disconnect', (reason) => {
      console.log(`[WebSocket] Client Disconnected: \x1b[31m${socket.id}\x1b[0m, Reason: ${reason}`);
    });
  });

  return io;
}

module.exports = initializeWebSocketServer;

