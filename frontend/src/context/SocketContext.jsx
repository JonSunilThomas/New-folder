/*
================================================================================
File: /frontend/src/context/SocketContext.jsx
Description: Provides a WebSocket connection instance (managed by socketService)
             to the application via context. Connection is managed externally
             (e.g., by AuthProvider).
================================================================================
*/
import React, { createContext, useContext, useEffect, useState } from 'react';
import socketService from '../services/socketService'; // Adjust path if needed
// AuthContext import might not be strictly needed here anymore unless used for other reasons
import AuthContext from './AuthContext';

// 1. Create the Context
const SocketContext = createContext(null); // Initialize with null

// 2. Create the Provider Component
export const SocketProvider = ({ children }) => {
  // NOTE: Connection/disconnection logic is now assumed to be handled
  //       by AuthProvider based on the token status.
  //       This provider's role is primarily to make the socketService instance
  //       available via context.

  // Optional: You could add listeners here to update state based on
  // socketService connection status if needed elsewhere, but the core
  // connect/disconnect calls are removed.
  // const [isConnected, setIsConnected] = useState(socketService.isConnected());
  // useEffect(() => {
  //   const handleConnect = () => setIsConnected(true);
  //   const handleDisconnect = () => setIsConnected(false);
  //   socketService.on('connect', handleConnect);
  //   socketService.on('disconnect', handleDisconnect);
  //   return () => {
  //     socketService.off('connect', handleConnect);
  //     socketService.off('disconnect', handleDisconnect);
  //   }
  // }, []);


  // Provide the socketService itself as the context value.
  // Components consuming this context can then call socketService.on, .off, .emit
  return (
    <SocketContext.Provider value={socketService}>
      {children}
    </SocketContext.Provider>
  );
};

// 3. Export the Context (optional, for direct consumption if needed)
export default SocketContext;

// --- Add getSocket() method to socketService.js ---
/*
  Ensure your `socketService.js` exports a way to retrieve the
  current socket instance if needed, although providing the whole
  service object via context is often sufficient.

  // Example addition to socketService.js
  getSocket: () => {
    return socket; // Return the internal socket variable
  },
  // You might also want an isConnected method:
  isConnected: () => {
    return socket && socket.connected;
  }

*/

