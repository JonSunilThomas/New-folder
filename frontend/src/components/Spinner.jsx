/*
================================================================================
File: /frontend/src/components/Spinner.js
Description: A shared, reusable loading spinner component.
================================================================================
*/
import React from 'react';

// We can define the animation using a <style> tag to inject keyframes
const keyframes = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const spinnerStyle = {
  border: '4px solid rgba(0, 0, 0, 0.1)',
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  borderLeftColor: '#09f',
  animation: 'spin 1s ease-in-out infinite',
};

const Spinner = () => {
  return (
    <>
      <style>{keyframes}</style>
      <div style={spinnerStyle}></div>
    </>
  );
};

export default Spinner;
