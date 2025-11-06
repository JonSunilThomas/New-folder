/*
================================================================================
File: /frontend/src/api/api.js
Description: Creates a centralized, pre-configured Axios instance for all API
             calls to the backend. It automatically attaches the JWT.
================================================================================
*/
import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  // Set the base URL for all API requests
  baseURL: 'http://localhost:5000', // Your backend server address
  headers: {
    'Content-Type': 'application/json',
  },
});

/*
  Request Interceptor:
  This function runs BEFORE each request is sent. It checks if a user token
  exists in localStorage and, if so, adds it to the Authorization header.
*/
api.interceptors.request.use(
  (config) => {
    console.log('[API Interceptor] Running for request:', config.url); // Log which request is being intercepted

    // Reads user info (which includes the token) from localStorage
    const userInfo = localStorage.getItem('userInfo');
    console.log('[API Interceptor] Read userInfo from localStorage:', userInfo); // Log the raw string

    if (userInfo) {
      try {
        // Parses the stored JSON string to get the token
        const parsedInfo = JSON.parse(userInfo);
        const token = parsedInfo.token;
        console.log('[API Interceptor] Extracted token:', token ? 'Token Found (see below)' : 'Token NOT Found in parsed userInfo');
        if (token) {
           console.log(token); // Log the actual token separately for clarity
           // Adds the 'Authorization: Bearer <token>' header to the request config
           config.headers.Authorization = `Bearer ${token}`;
           console.log('[API Interceptor] Set Authorization header:', config.headers.Authorization);
        } else {
            console.warn('[API Interceptor] userInfo present but token property is missing or empty.');
            // Optionally remove any potentially stale Authorization header
            delete config.headers.Authorization;
        }
      } catch (e) {
         console.error('[API Interceptor] Failed to parse userInfo from localStorage:', e);
         // Optionally remove any potentially stale Authorization header
         delete config.headers.Authorization;
      }
    } else {
        console.log('[API Interceptor] No userInfo found in localStorage. Authorization header not set.');
        // Optionally remove any potentially stale Authorization header
        delete config.headers.Authorization;
    }
    return config; // Returns the modified config for the request to proceed
  },
  (error) => {
    // Handles errors during request setup
    console.error('[API Interceptor] Error in request setup:', error);
    return Promise.reject(error);
  }
);

export default api;

