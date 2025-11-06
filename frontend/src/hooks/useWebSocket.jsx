/*
================================================================================
File: /frontend/src/hooks/useWebSocket.js
Description: A custom hook to simplify subscribing to WebSocket events within
             React components.
================================================================================
*/
import { useEffect, useCallback } from 'react';
import socketService from '../services/socketService';

const useWebSocket = (eventName, callback) => {
  // useCallback ensures the callback function reference is stable across re-renders,
  // preventing the useEffect from re-subscribing unnecessarily.
  const memoizedCallback = useCallback(callback, [callback]);

  useEffect(() => {
    // Subscribe to the specified event when the component mounts
    if (eventName && memoizedCallback) {
      socketService.on(eventName, memoizedCallback);
    }

    // Return a cleanup function to unsubscribe when the component unmounts.
    // This is crucial to prevent memory leaks.
    return () => {
      if (eventName && memoizedCallback) {
        socketService.off(eventName, memoizedCallback);
      }
    };
  }, [eventName, memoizedCallback]); // Re-run the effect only if eventName or callback changes
};

export default useWebSocket;
