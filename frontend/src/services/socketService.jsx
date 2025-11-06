/*
================================================================================
File: /frontend/src/services/socketService.js
Description: Manages the application's single WebSocket connection to the server.
================================================================================
*/
import { io } from 'socket.io-client';

let socket;

const socketService = {
  connect: (token) => {
    // Prevent multiple connections
    if (socket && socket.connected) {
      return;
    }

    // Establish the connection, sending the auth token
    socket = io('http://localhost:5000', { // Your backend server address
      auth: {
        token,
      },
    });

    socket.on('connect', () => {
      console.log('WebSocket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    socket.on('connect_error', (err) => {
      console.error('WebSocket connection error:', err.message);
    });
  },

  disconnect: () => {
    if (socket) {
      socket.disconnect();
    }
  },

  on: (eventName, callback) => {
    if (socket) {
      socket.on(eventName, callback);
    }
  },

  off: (eventName, callback) => {
    if (socket) {
      socket.off(eventName, callback);
    }
  },

  emit: (eventName, data) => {
    if (socket) {
      socket.emit(eventName, data);
    }
  },
};

export default socketService;
