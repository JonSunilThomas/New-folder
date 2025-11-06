/*
================================================================================
File: /frontend/src/modules/dashboard/pages/DeviceDetailPage.js
Description: The page for viewing all details and real-time data for a
             single device. Fetches latest data and listens for WebSocket updates.
             (Corrected ID usage for API calls)
================================================================================
*/
import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';

// --- Import Real Components & Contexts (Adjust paths as needed) ---
import api from '../../../api/api';
import AuthContext from '../../../context/AuthContext';
import SocketContext from '../../../context/SocketContext';
import MainLayout from '../../../components/MainLayout';
import ControlWidget from '../components/ControlWidget';

// --- Basic Inline Styles (Kept for Canvas rendering) ---
const styles = `
.device-detail-content { max-width: 900px; margin: 1rem auto; padding: 1rem; color: #eee; }
.device-info-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid #555; flex-wrap: wrap; }
.device-subtitle { margin: 0.2rem 0; color: #bbb; }
.settings-link { background: none; border: 1px solid #00aaff; color: #00aaff; padding: 8px 12px; border-radius: 4px; cursor: pointer; text-decoration: none; font-size: inherit; transition: background-color 0.2s, color 0.2s; white-space: nowrap; }
.settings-link:hover { background-color: #00aaff; color: #fff; }
.device-detail-section { margin-bottom: 2rem; padding: 1.5rem; background-color: #333; border-radius: 8px; }
.device-detail-section h2 { margin-top: 0; border-bottom: 1px solid #555; padding-bottom: 0.8rem; margin-bottom: 1rem; }
.live-data-list ul { list-style: none; padding: 0; margin: 0; max-height: 400px; overflow-y: auto; border: 1px solid #444; border-radius: 4px; background-color: #2a2a2a; }
.live-data-item { display: flex; justify-content: space-between; padding: 8px 12px; border-bottom: 1px dashed #555; font-size: 0.9em; font-family: monospace; flex-wrap: wrap; }
.live-data-item:last-child { border-bottom: none; }
.timestamp { color: #aaa; margin-right: 15px; white-space: nowrap; margin-bottom: 4px; }
.payload { margin: 0; white-space: pre-wrap; word-break: break-all; color: #ddd; text-align: left; flex-basis: 60%; }
.controls-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
.no-controls-message, .no-data-message { font-style: italic; color: #aaa; padding: 1rem 0; }
.inline-link { color: #00aaff; text-decoration: none; cursor: pointer; }
.inline-link:hover { text-decoration: underline; }
.loading, .error { text-align: center; padding: 40px; font-size: 1.2em; }
.error { color: #ff6b6b; }
`;


const DeviceDetailPage = () => {
  // Get the parameter from the URL - assume it's the MongoDB _id for fetching device details
  const { id: deviceDbIdParam } = useParams();
  const [deviceDbId, setDeviceDbId] = useState(deviceDbIdParam || null); // State for DB ID
  console.log(`[DeviceDetailPage Setup] Initial deviceDbId from route: ${deviceDbIdParam}`);

  const [device, setDevice] = useState(null); // Will hold the full device object including deviceId string
  const [liveData, setLiveData] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState(null);

  // Get user and loading state from AuthContext
  const { user, loading: authLoading } = useContext(AuthContext) || {};
  const token = user?.token;

  const socket = useContext(SocketContext);

  const MAX_LIVE_DATA_POINTS = 10;

   // Effect to update deviceDbId state if route param changes
   useEffect(() => {
     if (deviceDbIdParam && deviceDbIdParam !== deviceDbId) {
        console.log(`[DeviceDetailPage Setup] Route param changed, updating deviceDbId to: ${deviceDbIdParam}`);
        setDeviceDbId(deviceDbIdParam);
        setDevice(null);
        setLiveData([]);
        setLoadingData(true);
        setError(null);
     } else if (!deviceDbIdParam && !deviceDbId && !authLoading) {
         console.error('[DeviceDetailPage Setup] Error: Device DB ID is missing from URL.');
         setError('Device ID not found in URL.');
         setLoadingData(false);
     }
   }, [deviceDbIdParam, deviceDbId, authLoading]);

  // --- Effect 1: Fetch initial device info AND latest telemetry data ---
  useEffect(() => {
    // Wait for Auth Loading to finish AND check for valid token
    if (authLoading) {
        console.log('[DeviceDetailPage Effect1] Waiting for auth context to load...');
        setLoadingData(true);
        return;
    }
    if (!token) {
        console.warn('[DeviceDetailPage Effect1] Skipping fetch: Auth token not available after auth loaded.');
        setError(prev => prev || 'Authentication required.');
        setLoadingData(false);
        return;
    }

    // Prevent fetching if DB ID is missing or invalid
    if (!deviceDbId || typeof deviceDbId !== 'string') { // Check deviceDbId now
       console.log('[DeviceDetailPage Effect1] Skipping fetch: Invalid or missing device DB ID.', deviceDbId);
       if (loadingData && !error) setLoadingData(false);
       if (!error && !deviceDbId) setError('Device DB ID not available.');
       return;
    }

    const abortController = new AbortController();
    const { signal } = abortController;

    const fetchInitialData = async () => {
      setLoadingData(true);
      setError(null);
      console.log(`[DeviceDetailPage Effect1] Fetching initial data for deviceDbId: ${deviceDbId}`);
      try {
        const config = { headers: { /* Token added by interceptor */ }, signal };

        // --- Step 1: Fetch Device Info using DB ID ---
        console.log(`[DeviceDetailPage Effect1] Fetching device info from /api/devices/${deviceDbId}`);
        // Assuming /api/devices/:id expects the MongoDB _id
        const deviceResponse = await api.get(`/api/devices/${deviceDbId}`, config);
        const deviceData = deviceResponse.data;
        if (!deviceData || typeof deviceData !== 'object' || !deviceData.deviceId) {
             console.error("[DeviceDetailPage Effect1] API response.data is invalid:", deviceData);
             throw new Error("API returned invalid device data structure.");
        }
        setDevice(deviceData); // Set the full device object
        console.log('[DeviceDetailPage Effect1] Device info fetched:', deviceData);

        // --- Step 2: Fetch Telemetry using the deviceId string from deviceData ---
        const deviceIdString = deviceData.deviceId; // Get the correct string ID
        if (!deviceIdString) {
            throw new Error("Device data fetched successfully but missing deviceId string.");
        }
        console.log(`[DeviceDetailPage Effect1] Fetching latest telemetry using deviceIdString: ${deviceIdString}`);
        const telemetryResponse = await api.get(`/api/telemetry/${deviceIdString}/latest?limit=${MAX_LIVE_DATA_POINTS}`, config);
        const telemetryData = telemetryResponse.data;
        if (!telemetryData || !Array.isArray(telemetryData)) {
            console.error("[DeviceDetailPage Effect1] API telemetry response.data is invalid (expected array):", telemetryData);
            throw new Error("API returned invalid telemetry data structure (expected array).");
        }
        setLiveData(telemetryData);
        console.log('[DeviceDetailPage Effect1] Initial telemetry fetched:', telemetryData);

      } catch (err) {
        if (err.name === 'AbortError' || err.name === 'CanceledError') {
          console.log('[DeviceDetailPage Effect1] Initial fetch aborted.');
        } else {
          console.error("[DeviceDetailPage Effect1] Error fetching initial data (Full Error):", err);
           if (err.response && err.response.status === 401) {
              setError(`Authentication failed. Please log in again. (${err.message})`);
          } else {
              setError(`Failed to load initial device data: ${err.message || 'Check console/backend logs'}`);
          }
        }
      } finally {
        if (!signal.aborted) {
            setLoadingData(false);
            console.log('[DeviceDetailPage Effect1] Initial fetch finished.');
        } else {
             console.log('[DeviceDetailPage Effect1] Fetch aborted, not setting loading.');
        }
      }
    };

    fetchInitialData(); // Call fetch

    // Cleanup function
    return () => {
      console.log('[DeviceDetailPage Effect1] Cleanup: Aborting initial fetch.');
      abortController.abort();
    };
    // Depend on deviceDbId now instead of deviceId
  }, [deviceDbId, token, authLoading]); // <-- Changed dependency

  // --- Effect 2: Listen for Real-time Updates via WebSocket ---
  useEffect(() => {
    // Get the string deviceId from the fetched device state
    const currentDeviceIdString = device?.deviceId;

    // Wait for socket, and also wait until we have fetched the device info (to get the string ID)
    if (!socket || !socket.on || !socket.off || !currentDeviceIdString) {
        console.log('[DeviceDetailPage WS] Real Socket instance not ready OR device info not loaded yet (missing deviceId string). Real-time updates disabled.');
        return;
    }

    const handleTelemetryUpdate = (update) => {
      console.log("[DeviceDetailPage WS] Received WebSocket message:", update);
      // Ensure update is valid, for the correct device (using string ID), and contains data
      if (update && update.deviceId === currentDeviceIdString && update.data) {
        setLiveData(prevData => {
          const currentData = Array.isArray(prevData) ? prevData : [];
          const newRecords = Array.isArray(update.data) ? update.data : [update.data];

          const formattedNewRecords = newRecords.map((record, index) => ({
            _id: `ws_${Date.now()}_${index}`,
            deviceId: update.deviceId,
            payload: record.payload || record,
            timestamp: (record.timestamp ? (typeof record.timestamp === 'number' ? new Date(record.timestamp * 1000) : new Date(record.timestamp)) : new Date()).toISOString()
          }));
          console.log("[DeviceDetailPage WS] Adding new records:", formattedNewRecords);

          const combinedData = [...currentData, ...formattedNewRecords];
          const limitedData = combinedData.slice(-MAX_LIVE_DATA_POINTS);
          console.log("[DeviceDetailPage WS] Updated liveData state (showing latest):", limitedData);
          return limitedData;
        });
      } else {
          console.log("[DeviceDetailPage WS] Ignoring message (wrong deviceId, no data, or invalid update):", update);
      }
    };

    // Use the correct event name from your backend
    const BACKEND_EVENT_NAME = 'live-telemetry';

    console.log(`[DeviceDetailPage WS] Setting up listener for event: ${BACKEND_EVENT_NAME} for deviceId: ${currentDeviceIdString}`);
    socket.on(BACKEND_EVENT_NAME, handleTelemetryUpdate);

    // Cleanup: Remove listener when component unmounts or dependencies change
    return () => {
      console.log(`[DeviceDetailPage WS] Removing listener for event: ${BACKEND_EVENT_NAME} for deviceId: ${currentDeviceIdString}`);
      if (socket && socket.off) {
          socket.off(BACKEND_EVENT_NAME, handleTelemetryUpdate);
      }
    };
    // Depend on socket and the actual deviceId string from the device state
  }, [socket, device?.deviceId]); // <-- Changed dependency


  // --- Render Logic ---

  // Use authLoading OR loadingData for the main loading state
  if (authLoading || loadingData) {
    return (
      <MainLayout pageTitle="Loading...">
        <style>{styles}</style>
        <div className="device-detail-page loading">Loading device details...</div>
      </MainLayout>
    );
  }

  // Display error message if fetching failed OR if auth failed initially
  if (error) {
     return (
       <MainLayout pageTitle="Error">
        <style>{styles}</style>
        <div className="device-detail-page error">{error}</div>
       </MainLayout>
     );
  }

  // Handle case where device info couldn't be loaded
  if (!device || typeof device !== 'object' || Object.keys(device).length === 0) {
     console.error("[DeviceDetailPage Render] Device state is null or invalid:", device);
     return (
       <MainLayout pageTitle="Not Found">
         <style>{styles}</style>
         <div className="device-detail-page">Device info could not be loaded or device not found. Check console for details.</div>
       </MainLayout>
     );
  }

  // Main render when data is loaded
  return (
    <MainLayout pageTitle={device.name || device.deviceId}>
       <style>{styles}</style>
      <div className="device-detail-content">
        <div className="device-info-bar">
           {/* Display the string deviceId */}
           <p className="device-subtitle">
                <strong>Type:</strong> {device.type || 'N/A'} | <strong>ID:</strong> {device.deviceId}
            </p>
            <div>
              {/* Link to settings should use the DB ID */}
              <Link to={`/devices/${device._id}/settings`} className="settings-link">
                  Device Settings
              </Link>
            </div>
        </div>

        <section className="device-detail-section">
          <h2>Live Data</h2>
          {!liveData || liveData.length === 0 ? (
             <p className="no-data-message">Waiting for data...</p>
          ) : (
            <div className="live-data-list">
              <ul>
                {Array.isArray(liveData) && liveData.map((item, index) => (
                  <li key={item._id || `live-${index}`} className="live-data-item">
                    <span className="timestamp">{new Date(item.timestamp).toLocaleString()}</span>
                    <pre className="payload">{JSON.stringify(item.payload, null, 2)}</pre>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="device-detail-section">
            <h2>Controls</h2>
            {device.controls && device.controls.length > 0 ? (
              <div className="controls-grid">
                  {/* Pass REAL socket instance to ControlWidget */}
                  {device.controls.map(control => (
                      <ControlWidget key={control._id || control.commandKey} device={device} control={control} socket={socket} />
                  ))}
              </div>
            ) : (
              <p className="no-controls-message">
                No controls configured for this device yet. Go to {/* Link uses DB ID */}
                <Link to={`/devices/${device._id}/settings`} className="inline-link">Device Settings</Link> to add controls.
              </p>
            )}
        </section>
      </div>
    </MainLayout>
  );
};

// --- Make sure to export the component ---
export default DeviceDetailPage;

