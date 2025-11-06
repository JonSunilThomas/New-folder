/*
================================================================================
File: /frontend/src/modules/dashboard/components/Group.js
Description: Displays a group of devices, implementing the group card styling
             and rendering DeviceListItem for each device.
             (IMPROVED: Uses CSS classes for group card styling)
================================================================================
*/
import React from 'react';
import DeviceListItem from './DeviceListItem'; // Ensure this path is correct
// Assuming DashboardPage.css is imported in DashboardPage.jsx

const Group = ({ group, devices }) => {
  // Filter devices belonging to this group
  const groupDevices = devices.filter(device => device.group === group._id);

  return (
    // Apply the 'group-container' class here
    <div className="group-container">
      <h3>{group.name}</h3>
      {groupDevices.length > 0 ? (
        // The ul inside group-container will inherit display: flex and gap
        // from the CSS, arranging the device cards vertically with spacing.
        <ul>
          {groupDevices.map(device => (
            // DeviceListItem now uses the 'device-card-item' class
            <DeviceListItem key={device._id} device={device} />
          ))}
        </ul>
      ) : (
        <p style={{ color: '#888', fontSize: '0.9rem' }}>No devices in this group yet.</p>
      )}
    </div>
  );
};

export default Group;

