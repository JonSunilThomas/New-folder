/*
================================================================================
File: /frontend/src/modules/analytics/components/AIInsightCard.js
Description: A UI component designed to display a single alert or recommendation
             received from the backend's AI engine.
================================================================================
*/
import React from 'react';

const AIInsightCard = ({ notification }) => {
  // Base styles that can be modified
  const cardStyle = {
    borderLeft: '5px solid #ffc107', // Default color for recommendations
    padding: '15px',
    margin: '10px 0',
    backgroundColor: '#fffbe6',
    borderRadius: '4px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  };

  const titleStyle = {
    margin: 0,
    fontSize: '1.1rem',
    fontWeight: 'bold',
  };

  const messageStyle = {
    margin: '5px 0 0',
  };

  const timestampStyle = {
    fontSize: '0.8rem',
    color: '#6c757d',
    marginTop: '10px',
  };

  // Conditionally change the style based on the notification type
  if (notification.type === 'error' || notification.type === 'anomaly') {
    cardStyle.borderLeftColor = '#dc3545'; // Red for errors/anomalies
    cardStyle.backgroundColor = '#f8d7da';
  }

  return (
    <div style={cardStyle}>
      <h4 style={titleStyle}>{notification.title}</h4>
      <p style={messageStyle}>{notification.message}</p>
      <div style={timestampStyle}>
        {new Date(notification.timestamp).toLocaleString()}
      </div>
    </div>
  );
};

export default AIInsightCard;
