/*
================================================================================
File: /frontend/src/modules/dashboard/components/DynamicWidgetGrid.js
Description: A "smart" component that dynamically renders visualization widgets
             based on the keys found in a device's telemetry data.
================================================================================
*/
import React from 'react';
// We will create these components in the next steps
// import RealtimeChart from './RealtimeChart';
// import Gauge from './Gauge';

const DynamicWidgetGrid = ({ telemetry }) => {
  if (!telemetry || !telemetry.payload) {
    return <p>Waiting for data to render widgets...</p>;
  }

  // Get all the unique keys from the latest data payload
  const dataKeys = Object.keys(telemetry.payload);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
      {dataKeys.map(key => (
        <div key={key} style={{ border: '1px solid #eee', padding: '15px' }}>
          <h4>{key}</h4>
          {/* This is where the "smart" logic will go.
            For now, we'll just display the raw value.
            Later, we can add rules like:
            - If the key is 'voltage', render a <Gauge />.
            - If the key is 'temperature', render a <RealtimeChart />.
          */}
          <p>Current Value: {JSON.stringify(telemetry.payload[key])}</p>
        </div>
      ))}
    </div>
  );
};

export default DynamicWidgetGrid;
