/*
================================================================================
File: /frontend/src/context/AuthContext.jsx
Description: Creates a global React Context to manage user authentication state
             and triggers WebSocket connection based on auth status.
================================================================================
*/
import React, { createContext, useState, useEffect } from 'react';
import api from '../api/api'; // Assuming api.js is in ../api/
import socketService from '../services/socketService'; // Assuming socketService is in ../services/

// Create the context
const AuthContext = createContext();

// Create the provider component
export const AuthProvider = ({ children }) => {
  // State to hold the user object (which includes the token)
  const [user, setUser] = useState(null);
  // State to indicate if initial auth check is loading
  const [loading, setLoading] = useState(true);

  // Check localStorage for existing user session on initial app load
  useEffect(() => {
    console.log('[AuthProvider] Initial load effect running...');
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      try {
        const parsedUser = JSON.parse(userInfo);
        // Basic validation: Check if token exists
        if (parsedUser && parsedUser.token) {
          console.log('[AuthProvider] Found user info in localStorage:', parsedUser.username);
          setUser(parsedUser);
          // Connect WebSocket if user info with token is found
          console.log('[AuthProvider] Connecting WebSocket due to found user session.');
          socketService.connect(parsedUser.token);
        } else {
          console.warn('[AuthProvider] Found userInfo in localStorage but it was invalid (missing token?). Clearing.');
          localStorage.removeItem('userInfo'); // Clear invalid item
        }
      } catch (error) {
        console.error('[AuthProvider] Failed to parse userInfo from localStorage:', error);
        localStorage.removeItem('userInfo'); // Clear corrupted item
      }
    } else {
      console.log('[AuthProvider] No user info found in localStorage.');
    }
    // Finished initial check
    setLoading(false);
  }, []); // Empty dependency array ensures this runs only once on mount

  // Login function
  const login = async (email, password) => {
    console.log('[AuthProvider] Attempting login...');
    try {
      // Call the login API endpoint (defined in api.js baseURL + '/auth/login')
      const { data } = await api.post('/auth/login', { email, password });
      if (data && data.token) { // Ensure response includes user data and token
        console.log('[AuthProvider] Login successful:', data.username);
        // Store the entire user object (including token) in localStorage
        localStorage.setItem('userInfo', JSON.stringify(data));
        // Update the user state
        setUser(data);
        // Connect the WebSocket using the received token
        console.log('[AuthProvider] Connecting WebSocket after login.');
        socketService.connect(data.token);
      } else {
         console.error('[AuthProvider] Login response missing data or token.');
         throw new Error('Invalid login response from server.');
      }
    } catch (error) {
      // Log detailed error, re-throw for the component to handle UI feedback
      console.error('[AuthProvider] Login failed:', error.response?.data?.message || error.message);
      throw error; // Re-throw the error so LoginPage can display it
    }
  };

  // Logout function
  const logout = () => {
    console.log('[AuthProvider] Logging out...');
    // Remove user info from localStorage
    localStorage.removeItem('userInfo');
    // Clear user state
    setUser(null);
    // Disconnect the WebSocket
    console.log('[AuthProvider] Disconnecting WebSocket.');
    socketService.disconnect();
  };

  // Provide user state, loading status, and auth functions to children
  // IMPORTANT: The value provided includes 'user' object, NOT 'token' directly.
  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Export the context itself (for useContext hook)
export default AuthContext;

/*
  NOTE FOR CONSUMING COMPONENTS (like DeviceDetailPage):
  To get the token, you need to access it via the 'user' object:

  import React, { useContext } from 'react';
  import AuthContext from './AuthContext'; // Adjust path

  function MyComponent() {
    const { user } = useContext(AuthContext); // Get the user object
    const token = user?.token; // Access the token *inside* the user object

    // Now use the 'token' variable
    // ...
  }
*/
