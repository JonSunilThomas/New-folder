/*
================================================================================
File: /frontend/src/modules/analytics/components/DeviceComparisonChart.js
Description: A specialized chart component for displaying and comparing
             historical data from multiple devices using the Recharts library.
================================================================================
*/
import React from 'react';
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

// A set of predefined colors for the chart lines
const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE', '#00C49F'];

const DeviceComparisonChart = ({ data, devices, dataKey }) => {
  if (!data || data.length === 0 || !dataKey) {
    return <p>Select devices, a data point, and a time range to view comparison data.</p>;
  }

  // --- Data Transformation ---
  // Recharts needs data in a specific format. We transform the raw telemetry array
  // into an array of objects where each object is a timestamp, and each device's
  // value is a key in that object.
  const formattedData = data.reduce((acc, curr) => {
    // FIX: Use 'timestamp' field for the device's recorded time, not 'createdAt'
    const timestamp = new Date(curr.timestamp).toLocaleTimeString();
    const value = curr.payload[dataKey];

    // Find if an entry for this timestamp already exists
    let timeEntry = acc.find(item => item.timestamp === timestamp);

    if (timeEntry) {
      // If it exists, add the value for the current device
      timeEntry[curr.deviceId] = value;
    } else {
      // If not, create a new entry
      acc.push({
        timestamp,
        [curr.deviceId]: value,
      });
    }
    return acc;
  }, []);


  return (
    <div style={{ width: '100%', height: 400 }}>
      <ResponsiveContainer>
        <LineChart
          data={formattedData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" />
          <YAxis />
          <Tooltip />
          <Legend />
          {devices.map((device, index) => (
            <Line 
              key={device._id} 
              type="monotone" 
              dataKey={device.deviceId} // The key in our formattedData
              name={device.name || device.deviceId} // Display name for the legend
              stroke={COLORS[index % COLORS.length]} // Assign a unique color
              activeDot={{ r: 8 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DeviceComparisonChart;
