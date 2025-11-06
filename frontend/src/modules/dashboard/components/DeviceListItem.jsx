/*
================================================================================
File: /frontend/src/modules/dashboard/components/DeviceListItem.js
Description: A component that renders a single device as a card within a group,
             showing its name and real-time status using CSS classes.
             (IMPROVED: Uses CSS classes for nested card style)
================================================================================
*/
import React from 'react';
import { Link } from 'react-router-dom';
// The DashboardPage.css (which defines .device-card-item etc.) should be
// imported in DashboardPage.jsx, which is a parent of this component.
// No direct import needed here, assuming global or parent import.

const DeviceListItem = ({ device }) => {
  // Use the actual status from the device object, default to 'unknown' if missing
  const status = device.status || 'unknown';
  // Dynamically create the class string for the status indicator
  const statusClass = `status-indicator ${status}`; // e.g., "status-indicator online"

  return (
    // Apply the 'device-card-item' class to the list item
    <li className="device-card-item">
      {/* Link to the device detail page, showing name or ID */}
      <Link to={`/devices/${device._id}`}>{device.name || device.deviceId}</Link>
      {/* Apply device-status class to the container */}
      <span className="device-status">
        {/* Apply status-indicator and specific status class */}
        <span className={statusClass}></span>
        {status} {/* Display the status text */}
      </span>
    </li>
  );
};

export default DeviceListItem;

