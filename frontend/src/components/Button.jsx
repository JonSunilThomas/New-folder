/*
================================================================================
File: /frontend/src/components/Button.js
Description: A shared, reusable button component for the entire application.
================================================================================
*/
import React from 'react';

// A basic CSS object for styling. In a larger app, this would be a CSS class.
const buttonStyle = {
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  padding: '10px 20px',
  borderRadius: '5px',
  cursor: 'pointer',
  fontSize: '16px',
};

const Button = ({ onClick, children, type = 'button' }) => {
  return (
    <button type={type} onClick={onClick} style={buttonStyle}>
      {children}
    </button>
  );
};

export default Button;
