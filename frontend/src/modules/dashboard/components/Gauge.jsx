/*
================================================================================
File: /frontend/src/modules/dashboard/components/Gauge.js
Description: A reusable component for displaying a single real-time telemetry
             value in a gauge-like format.
================================================================================
*/
import React from 'react';

const gaugeContainerStyle = {
  width: '100%',
  textAlign: 'center',
};

const gaugeValueStyle = {
  fontSize: '2.5rem',
  fontWeight: 'bold',
  margin: '10px 0',
};

const gaugeLabelStyle = {
  fontSize: '1rem',
  color: '#6c757d',
  textTransform: 'uppercase',
};

const Gauge = ({ value, label, unit = '' }) => {
  // Format the value to a fixed number of decimal places if it's a number
  const formattedValue = typeof value === 'number' ? value.toFixed(2) : value;

  return (
    <div style={gaugeContainerStyle}>
      <div style={gaugeValueStyle}>
        {formattedValue} {unit}
      </div>
      <div style={gaugeLabelStyle}>
        {label}
      </div>
    </div>
  );
};

export default Gauge;
