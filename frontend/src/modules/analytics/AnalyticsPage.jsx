/*
================================================================================
File: /frontend/src/modules/analytics/AnalyticsPage.js
Description: Analytics page, now correctly using the MainLayout component.
================================================================================
*/
import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import DeviceComparisonChart from './components/DeviceComparisonChart';
// --- FIX: Import MainLayout ---
import MainLayout from '../../components/MainLayout';
// --- End FIX ---
// Import styles specific to this page content
import './AnalyticsPage.css';
import Button from '../../components/Button';

const AnalyticsPage = () => {
  // State and logic remain the same
  const [devices, setDevices] = useState([]);
  const [selectedDevices, setSelectedDevices] = useState([]);
  const [dataKey, setDataKey] = useState('');
  const [timeRange, setTimeRange] = useState('24h');
  const [comparisonData, setComparisonData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // --- useEffect for fetchDevices remains the same ---
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const { data } = await api.get('/api/devices');
        setDevices(data);
        setFetchError('');
      } catch (error) {
        console.error('Failed to fetch devices', error);
        setFetchError('Failed to load device list.');
      }
    };
    fetchDevices();
   }, []);

  // --- handleDeviceSelection remains the same ---
  const handleDeviceSelection = (deviceId) => {
      setSelectedDevices(prev =>
      prev.includes(deviceId)
        ? prev.filter(id => id !== deviceId)
        : [...prev, deviceId]
    );
   };

  // --- handleAnalyze remains the same ---
  const handleAnalyze = async () => {
    if (selectedDevices.length === 0 || !dataKey) {
      alert('Please select at least one device and enter a data key (e.g., voltage) to analyze.');
      return;
    }
    setLoading(true);
    setFetchError('');
    setComparisonData([]);
    try {
      const promises = selectedDevices.map(id =>
        api.get(`/api/telemetry/${id}?range=${timeRange}`)
      );
      const responses = await Promise.all(promises);
      const allData = responses.flatMap(res => res.data);
      if (allData.length === 0) {
        setFetchError(`No '${dataKey}' data found for the selected devices in the last ${timeRange}.`);
      }
      setComparisonData(allData);
    } catch (error) {
      console.error('Failed to fetch comparison data', error);
      setFetchError('Failed to fetch comparison data. Please check the data key and try again.');
    } finally {
      setLoading(false);
    }
   };
  // --- End handlers ---

  const availableKeys = devices.find(d => selectedDevices.includes(d._id))?.schema?.map(s => s.key) || [];

  return (
    // --- FIX: Wrap with MainLayout and pass pageTitle ---
    <MainLayout pageTitle="Device Analytics">
      {/* Optional: Added a wrapper div */}
      <div className="analytics-page-content">
        {/* Page specific title can be removed if using layout title */}
        {/* <h1 className="page-title">Device Analytics</h1> */}
        <p className="page-subtitle">Compare historical data across multiple devices.</p>

        <div className="controls-container">
           {/* Controls Section */}
           <div className="control-section">
             <h4>1. Select Devices</h4>
             {fetchError && devices.length === 0 && <p className="error-text">{fetchError}</p>}
             <div className="device-selection-list">
               {devices.map(device => (
                 <div key={device._id} className="checkbox-item">
                   <input
                     type="checkbox"
                     id={`device-${device._id}`}
                     value={device._id}
                     checked={selectedDevices.includes(device._id)}
                     onChange={() => handleDeviceSelection(device._id)}
                   />
                   <label htmlFor={`device-${device._id}`}>{device.name || device.deviceId}</label>
                 </div>
               ))}
             </div>
           </div>

           <div className="control-section">
             <h4>2. Select Data Point</h4>
             <input
               type="text"
               className="form-input"
               placeholder="e.g., voltage, temperature"
               value={dataKey}
               onChange={(e) => setDataKey(e.target.value)}
               list="dataKeys"
             />
             <datalist id="dataKeys">
               {availableKeys.map(key => <option key={key} value={key} />)}
             </datalist>
             {selectedDevices.length > 0 && availableKeys.length === 0 && (
                <small style={{color: '#888', display: 'block', marginTop: '5px'}}>
                  Selected device(s) might not have schema data yet. Type the key manually.
                </small>
             )}
           </div>

           <div className="control-section">
             <h4>3. Select Time Range</h4>
             <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="form-input"
             >
               <option value="1h">Last Hour</option>
               <option value="24h">Last 24 Hours</option>
               <option value="7d">Last 7 Days</option>
             </select>
           </div>

           <div className="control-section action-button">
             <Button onClick={handleAnalyze} disabled={loading || selectedDevices.length === 0 || !dataKey} variant="primary">
               {loading ? 'Loading...' : 'Analyze'}
             </Button>
           </div>
        </div>

        <hr className="divider"/>

        <div className="chart-container">
          {loading && <p className="loading-text">Loading chart data...</p>}
          {fetchError && !loading && <p className="error-text">{fetchError}</p>}
          {!loading && !fetchError && comparisonData.length > 0 && (
            <DeviceComparisonChart
              data={comparisonData}
              devices={devices.filter(d => selectedDevices.includes(d._id))}
              dataKey={dataKey}
            />
          )}
          {!loading && !fetchError && comparisonData.length === 0 && selectedDevices.length > 0 && dataKey && (
              <p className="info-text">Select devices, data point, and range, then click Analyze.</p>
          )}
        </div>
      </div>
    {/* --- END Wrapper --- */}
    </MainLayout>
  );
};

export default AnalyticsPage;

