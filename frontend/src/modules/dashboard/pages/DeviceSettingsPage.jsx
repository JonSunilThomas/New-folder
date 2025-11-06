/*
================================================================================
File: /frontend/src/modules/dashboard/pages/DeviceSettingsPage.js
Description: A page for configuring a device's settings.
             (Connects to actual backend via imported api instance)
================================================================================
*/
import React, { useState, useEffect, useContext, createContext } from 'react'; // Added createContext for placeholder
import { useParams, Link } from 'react-router-dom';

// --- Import Real Components, Contexts, and API ---
// These imports assume the files exist in your project structure.
// They will cause errors in the Canvas preview but are correct for your app.
import api from '../../../api/api'; // Use the actual configured api instance
import AuthContext from '../../../context/AuthContext';
import MainLayout from '../../../components/MainLayout';
import Button from '../../../components/Button';
import ControlConfigurator from '../components/ControlConfigurator';

// --- Placeholders ONLY for Components/Context needed for Canvas rendering ---
// Remove these when integrating into your actual project

// Placeholder MainLayout
const PlaceholderMainLayout = ({ pageTitle, children }) => (
  <div style={{ fontFamily: 'sans-serif', color: '#eee', background: '#222', minHeight: '100vh', padding: '1rem' }}>
    <header style={{ borderBottom: '1px solid #555', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
      <h1>{pageTitle || 'Settings'}</h1>
    </header>
    {children}
  </div>
);

// Placeholder Button
const PlaceholderButton = ({ children, onClick, variant, size, className, ...props }) => (
  <button
    onClick={onClick}
    className={className}
    style={{
      padding: size === 'small' ? '4px 8px' : '8px 15px', margin: '5px', cursor: 'pointer', borderRadius: '4px',
      border: variant?.includes('outline') ? '1px solid' : 'none',
      borderColor: variant?.includes('danger') ? '#dc3545' : '#007bff',
      backgroundColor: variant?.includes('outline') ? 'transparent' : (variant?.includes('danger') ? '#dc3545' : '#007bff'),
      color: variant?.includes('outline') ? (variant?.includes('danger') ? '#dc3545' : '#007bff') : 'white',
    }}
    {...props}
  >
    {children}
  </button>
);

// Placeholder ControlConfigurator
const PlaceholderControlConfigurator = ({ device, onSave, formClassName }) => {
    const [label, setLabel] = useState('');
    const [type, setType] = useState('button');
    const [key, setKey] = useState('');
    const handleSubmit = (e) => { e.preventDefault(); onSave({ label, controlType: type, commandKey: key }); };
    return (
        <form onSubmit={handleSubmit} className={formClassName} style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed #555' }}>
            <h4>Add New Control (Placeholder)</h4>
            <div><label>Label: </label><input type="text" value={label} onChange={(e) => setLabel(e.target.value)} required /></div>
            <div><label>Type: </label><select value={type} onChange={(e) => setType(e.target.value)}><option value="button">Button</option><option value="slider">Slider</option></select></div>
            <div><label>Command Key: </label><input type="text" value={key} onChange={(e) => setKey(e.target.value)} required /></div>
            <PlaceholderButton type="submit" variant="success">Add Control</PlaceholderButton>
        </form>
    );
};
// Use placeholders if real components aren't available in this scope (for Canvas)
const EffectiveMainLayout = MainLayout || PlaceholderMainLayout;
const EffectiveButton = Button || PlaceholderButton;
const EffectiveControlConfigurator = ControlConfigurator || PlaceholderControlConfigurator;
// --- End Placeholders ---


// --- Basic Inline Styles (Kept for Canvas rendering) ---
const styles = `
.settings-page-content { max-width: 800px; margin: 1rem auto; padding: 1rem; color: #eee; }
.back-link { color: #00aaff; text-decoration: none; margin-bottom: 1.5rem; display: inline-block; }
.back-link:hover { text-decoration: underline; }
.settings-section { margin-bottom: 2.5rem; padding: 1.5rem; background-color: #333; border-radius: 8px; }
.settings-section h3 { margin-top: 0; border-bottom: 1px solid #555; padding-bottom: 0.8rem; margin-bottom: 1rem; }
.section-description { font-size: 0.9em; color: #bbb; margin-bottom: 1.5rem; }
.schema-list { margin-bottom: 1.5rem; }
.schema-item { display: flex; align-items: center; margin-bottom: 0.8rem; flex-wrap: wrap; }
.schema-key { font-weight: bold; margin-right: 10px; min-width: 120px; color: #ccc; }
.form-input.schema-input { flex-grow: 1; padding: 8px 12px; background-color: #444; border: 1px solid #666; color: #eee; border-radius: 4px; min-width: 200px; }
.save-schema-button { margin-top: 1rem; }
.info-text { font-style: italic; color: #aaa; }
.divider { border: none; border-top: 1px solid #555; margin: 2rem 0; }
.existing-controls { margin-bottom: 2rem; }
.existing-controls h4 { margin-bottom: 1rem; color: #ccc; }
.control-item-display { display: flex; justify-content: space-between; align-items: center; background-color: #444; padding: 10px 15px; border-radius: 4px; margin-bottom: 0.8rem; flex-wrap: wrap; gap: 10px; }
.control-item-display span { margin-right: 15px; color: #ddd; }
.control-configurator-form { padding-top: 1.5rem; border-top: 1px dashed #555; margin-top: 1.5rem; }
.loading, .error { text-align: center; padding: 40px; font-size: 1.2em; }
.error { color: #ff6b6b; }
`;

const DeviceSettingsPage = () => {
  // Use DB ID from route params for fetching device settings
  const { id: deviceDbId } = useParams();
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [schema, setSchema] = useState([]);
  // Get token and loading state from REAL AuthContext
  const { user, loading: authLoading } = useContext(AuthContext) || {};
  const token = user?.token;

  // Fetch device data on mount
  useEffect(() => {
    // Wait for auth context to load
    if (authLoading) {
        console.log('[DeviceSettingsPage] Waiting for auth context...');
        setLoading(true);
        return;
    }
     // Check for token after auth has loaded
     if (!token) {
        console.warn('[DeviceSettingsPage] Skipping fetch: Auth token not available.');
        setError('Authentication required. Please log in.');
        setLoading(false);
        return;
    }
    // Check for device ID
    if (!deviceDbId) {
        console.error('[DeviceSettingsPage] Skipping fetch: Device DB ID missing from URL.');
        setError('Device ID not found in URL.');
        setLoading(false);
        return;
    }

    const abortController = new AbortController();
    const { signal } = abortController;

    console.log('[DeviceSettingsPage] useEffect started. Fetching device...');
    const fetchDevice = async () => {
      // --- Use the imported 'api' instance ---
      const apiUrl = `/api/devices/${deviceDbId}`;
      try {
        setLoading(true);
        setError('');
        console.log(`[DeviceSettingsPage] Making API call to ${apiUrl}`);
        // API instance automatically adds token via interceptor
        const response = await api.get(apiUrl, { signal });
        // --- Access data from Axios response ---
        const deviceData = response.data;

        console.log('[DeviceSettingsPage] API call successful. Data:', deviceData);
        if (!deviceData || typeof deviceData !== 'object') {
            throw new Error("Invalid device data received from API.");
        }
        setDevice(deviceData);
        setSchema(deviceData.schema || []);
        setError('');
      } catch (err) {
        if (err.name === 'CanceledError' || err.name === 'AbortError') {
          console.log('[DeviceSettingsPage] Fetch aborted.');
        } else {
          console.error('[DeviceSettingsPage] API call failed:', err.response?.data || err.message || err);
           const errorMsg = err.response?.data?.message || err.message || 'Unknown error';
           if (err.response?.status === 401) {
              setError(`Authentication failed: ${errorMsg}`);
           } else {
              setError(`Failed to fetch device settings: ${errorMsg}`);
           }
        }
      } finally {
        if (!signal.aborted) {
            console.log('[DeviceSettingsPage] Setting loading to false in finally block.');
            setLoading(false);
        } else {
             console.log('[DeviceSettingsPage] Fetch aborted, not setting loading.');
        }
      }
    };

    fetchDevice();

    // Cleanup function to abort the request
    return () => {
      console.log('[DeviceSettingsPage] Cleanup: Aborting fetch.');
      abortController.abort();
    };
  }, [deviceDbId, token, authLoading]); // Re-run if ID, token, or auth loading state changes

  // Update local schema state
  const handleSchemaChange = (index, newDisplayName) => {
    const updatedSchema = [...schema];
    if (updatedSchema[index]) {
      updatedSchema[index].displayName = newDisplayName;
      setSchema(updatedSchema);
    }
  };

  // Save updated schema to backend
  const handleSaveSchema = async () => {
    if (!token) return setError("Authentication required.");
    console.log('[DeviceSettingsPage] Attempting to save schema:', schema);
    try {
        // --- Use imported api instance ---
        await api.patch(`/api/devices/${deviceDbId}/schema`, { schema });
        alert('Schema updated successfully!');
        console.log('[DeviceSettingsPage] Schema saved successfully.');
    } catch (err) {
        alert('Failed to update schema.');
        console.error('[DeviceSettingsPage] Error saving schema:', err.response?.data || err.message);
    }
  };

  // Save new control to backend
  const handleSaveControl = async (newControl) => {
     if (!token) return setError("Authentication required.");
     console.log('[DeviceSettingsPage] Attempting to save control:', newControl);
    try {
        // --- Use imported api instance ---
        const response = await api.post(`/api/devices/${deviceDbId}/controls`, newControl);
        // --- Access data from Axios response ---
        const updatedControls = response.data;
        if (!Array.isArray(updatedControls)){
            console.error("[DeviceSettingsPage] Invalid controls data received after save:", updatedControls);
            throw new Error("Invalid response format after saving control.");
        }
        setDevice(prevDevice => ({...prevDevice, controls: updatedControls})); // Update local state
        alert('Control added successfully!');
        console.log('[DeviceSettingsPage] Control saved successfully. Updated controls:', updatedControls);
    } catch (err) {
        alert('Failed to add control.');
        console.error('[DeviceSettingsPage] Error saving control:', err.response?.data || err.message);
    }
  };

  // Handle deleting a control
  const handleDeleteControl = async (controlId) => {
      if (!token) return setError("Authentication required.");
      // Replace confirm with a custom modal in a real app
      if (!confirm('Are you sure you want to delete this control? (window.confirm used - replace with modal)')) {
          return;
      }
      console.log(`[DeviceSettingsPage] Attempting to delete control ID: ${controlId}`);
      try {
          // --- Use imported api instance ---
          const response = await api.delete(`/api/devices/${deviceDbId}/controls/${controlId}`);
          // --- Access data from Axios response ---
          const updatedControls = response.data;
           if (!Array.isArray(updatedControls)){
                console.error("[DeviceSettingsPage] Invalid controls data received after delete:", updatedControls);
                throw new Error("Invalid response format after deleting control.");
           }
          setDevice(prevDevice => ({...prevDevice, controls: updatedControls})); // Update local state
          alert('Control deleted successfully!');
          console.log('[DeviceSettingsPage] Control deleted successfully. Updated controls:', updatedControls);
      } catch (err) {
          alert('Failed to delete control.');
          console.error('[DeviceSettingsPage] Error deleting control:', err.response?.data || err.message);
      }
  };


  // --- Render logic ---
  // Handle initial auth loading state
  if (authLoading) {
      return ( <EffectiveMainLayout pageTitle="Loading..."><div className="settings-page loading">Loading authentication...</div></EffectiveMainLayout> );
  }

  if (loading) return ( <EffectiveMainLayout pageTitle="Loading Settings..."><div className="settings-page loading">Loading...</div></EffectiveMainLayout> );
  if (error) return ( <EffectiveMainLayout pageTitle="Error"><div className="settings-page error">{error}</div></EffectiveMainLayout> );
  // Handle case where device fetch finished but device is null
  if (!device && !loading) return ( <EffectiveMainLayout pageTitle="Not Found"><div className="settings-page">Device not found or failed to load. Check console.</div></EffectiveMainLayout> );


  return (
    <EffectiveMainLayout pageTitle={`Settings: ${device.name || device.deviceId}`}>
      {/* Inject styles */}
      <style>{styles}</style>
      <div className="settings-page-content">
        {/* Ensure Link uses the correct ID for the detail page */}
        <Link to={`/devices/${deviceDbId}`} className="back-link">&larr; Back to Device Details</Link>

        {/* --- Schema Section --- */}
        <section className="settings-section">
          <h3>Data Schema Management</h3>
          <p className="section-description">Set user-friendly display names for your data keys.</p>
          <div className="schema-list">
             {/* Ensure schema is an array before mapping */}
            {Array.isArray(schema) && schema.map((item, index) => (
                <div key={item.key || index} className="schema-item">
                    <strong className="schema-key">{item.key || 'Unknown Key'}:</strong>
                    <input
                        type="text"
                        className="form-input schema-input"
                        value={item.displayName || ''}
                        onChange={(e) => handleSchemaChange(index, e.target.value)}
                        placeholder="Enter display name"
                    />
                </div>
            ))}
          </div>
          {/* Ensure schema is an array */}
          {Array.isArray(schema) && schema.length > 0 && (
            <EffectiveButton
              variant="primary"
              onClick={handleSaveSchema}
              className="save-schema-button" // Use className for margin
            >
              Save Schema Changes
            </EffectiveButton>
          )}
           {(!Array.isArray(schema) || schema.length === 0) && (
               <p className="info-text">No schema defined yet. Keys appear here after the first data message.</p>
           )}
        </section>

        <hr className="divider"/>

        {/* --- Controls Section --- */}
        <section className="settings-section">
          <h3>Control Widgets</h3>
          {/* Display Existing Controls */}
          {/* Ensure device.controls is an array */}
          {device.controls && Array.isArray(device.controls) && device.controls.length > 0 && (
            <div className="existing-controls">
              <h4>Existing Controls:</h4>
              {device.controls.map(control => (
                <div key={control._id} className="control-item-display">
                  <span><strong>Label:</strong> {control.label || 'N/A'}</span>
                  <span><strong>Type:</strong> {control.controlType || 'N/A'}</span>
                  <span><strong>Key:</strong> {control.commandKey || 'N/A'}</span>
                  {/* Use Button component for delete */}
                  <EffectiveButton
                    variant="danger-outline"
                    size="small"
                    onClick={() => handleDeleteControl(control._id)}
                    // Assuming Button component applies correct classes
                  >
                    Delete
                  </EffectiveButton>
                </div>
              ))}
            </div>
          )}
          {/* Add New Control Form - pass class defined in CSS */}
          {/* Ensure ControlConfigurator receives device */}
          <EffectiveControlConfigurator device={device} onSave={handleSaveControl} formClassName="control-configurator-form" />
        </section>
      </div>
    </EffectiveMainLayout>
  );
};

export default DeviceSettingsPage;

