/*
================================================================================
File: /frontend/src/modules/dashboard/components/RealtimeChart.js
Description: A reusable line chart component for displaying both historical
             and live-updating time-series data using the Recharts library.
================================================================================
*/
import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

// The maximum number of data points to display on the chart at one time
const MAX_DATA_POINTS = 30;

const RealtimeChart = ({ historicalData = [], liveData, dataKey }) => {
  const [chartData, setChartData] = useState([]);

  // This effect runs once to initialize the chart with historical data
  useEffect(() => {
    // BUG FIX: Use 'timestamp' from the device, not 'createdAt' from the database
    const formattedHistoricalData = historicalData.map(d => ({
      timestamp: new Date(d.timestamp).toLocaleTimeString(),
      value: d.payload[dataKey]
    }));
    setChartData(formattedHistoricalData);
  }, [historicalData, dataKey]);

  // This effect runs every time a new live data point arrives
  useEffect(() => {
    if (liveData && liveData.payload[dataKey] !== undefined) {
      setChartData(currentData => {
        // BUG FIX: Use 'timestamp' from the device, not the database save time
        const newDataPoint = {
          timestamp: new Date(liveData.timestamp).toLocaleTimeString(),
          value: liveData.payload[dataKey]
        };

        // Add the new data point and keep the array size limited
        const updatedData = [...currentData, newDataPoint];
        if (updatedData.length > MAX_DATA_POINTS) {
          return updatedData.slice(updatedData.length - MAX_DATA_POINTS);
        }
        return updatedData;
      });
    }
  }, [liveData, dataKey]);

  if (chartData.length === 0) {
    return <p>Waiting for {dataKey} data...</p>;
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
        >
          <XAxis dataKey="timestamp" />
          <YAxis />
          <Tooltip />
          <Legend />
          <CartesianGrid stroke="#f5f5f5" />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="#8884d8" 
            strokeWidth={2}
            dot={false}
            name={dataKey}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RealtimeChart;
