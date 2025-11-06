/*
================================================================================
File: /frontend/src/modules/dashboard/hooks/useDeviceData.js
Description: A custom hook to encapsulate the logic for fetching and managing
             all data related to a single device, including live updates.
================================================================================
*/
import { useState, useEffect, useCallback } from 'react';
import api from '../../../api/api';
import socketService from '../../../services/socketService';

const MAX_CHART_POINTS = 30; // Max points for the realtime chart

const useDeviceData = (deviceId) => {
  const [device, setDevice] = useState(null);
  const [telemetry, setTelemetry] = useState([]);
  const [liveDataPoint, setLiveDataPoint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch initial data (device details and historical telemetry)
  useEffect(() => {
    const fetchInitialData = async () => {
      if (!deviceId) return;
      
      try {
        setLoading(true);
        const [deviceRes, telemetryRes] = await Promise.all([
          api.get(`/api/devices/${deviceId}`),
          api.get(`/api/telemetry/${deviceId}?range=1h`) // Fetch last hour of data
        ]);

        setDevice(deviceRes.data);
        setTelemetry(telemetryRes.data);
        setError('');
      } catch (err) {
        setError('Failed to fetch initial device data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [deviceId]);

  // Handle live data updates via WebSocket
  const handleNewTelemetry = useCallback((message) => {
    if (device && message.deviceId === device.deviceId) {
      const latestData = message.data[message.data.length - 1];
      
      // Update the historical list for charts
      setTelemetry(prevTelemetry => {
        const updated = [...prevTelemetry, latestData];
        return updated.length > MAX_CHART_POINTS 
          ? updated.slice(updated.length - MAX_CHART_POINTS) 
          : updated;
      });

      // Update the single latest data point for gauges
      setLiveDataPoint(latestData);
    }
  }, [device]);

  useEffect(() => {
    socketService.on('live-telemetry', handleNewTelemetry);
    return () => {
      socketService.off('live-telemetry', handleNewTelemetry);
    };
  }, [handleNewTelemetry]);

  return { device, telemetry, liveDataPoint, loading, error };
};

export default useDeviceData;
