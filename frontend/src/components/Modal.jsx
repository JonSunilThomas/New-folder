/*
================================================================================
File: /frontend/src/components/Modal.js
Description: A shared, reusable modal (pop-up) component.
================================================================================
*/
import React from 'react';

// Styles for the modal components
const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle = {
  backgroundColor: '#fff',
  padding: '20px',
  borderRadius: '5px',
  width: '500px',
  maxWidth: '90%',
  position: 'relative',
};

const closeButtonStyle = {
  position: 'absolute',
  top: '10px',
  right: '10px',
  background: 'transparent',
  border: 'none',
  fontSize: '1.5rem',
  cursor: 'pointer',
};

const Modal = ({ isOpen, onClose, children }) => {
  // If the modal is not open, render nothing
  if (!isOpen) {
    return null;
  }

  return (
    // The overlay that covers the page
    <div style={modalOverlayStyle} onClick={onClose}>
      {/* The modal content window */}
      {/* e.stopPropagation() prevents the modal from closing when clicking inside the content area */}
      <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
        <button style={closeButtonStyle} onClick={onClose}>&times;</button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
