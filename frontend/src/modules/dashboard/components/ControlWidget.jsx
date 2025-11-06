/*
================================================================================
File: /frontend/src/modules/dashboard/components/ControlWidget.js
Description: Renders a single, user-configured control (e.g., button, slider)
             and handles sending commands to the backend.
             (IMPROVED: Uses CSS classes for styling)
================================================================================
*/
import React from 'react';
import { useState, useEffect } from 'react';
import socketService from '../../../services/socketService';
// Import a CSS file for styling (we'll create this next)
import './ControlWidget.css'; 

const ControlWidget = ({ device, control }) => {
  const [sliderValue, setSliderValue] = useState(control.min || 0);
  const [toggleValue, setToggleValue] = useState(false); 

  useEffect(() => {
    setSliderValue(control.min || 0);
    setToggleValue(false); 
  }, [control]);

  const sendCommand = (valueToSend) => {
    const command = {
      deviceId: device.deviceId,
      control: { 
        commandKey: control.commandKey, 
        controlType: control.controlType 
      }, 
      value: valueToSend,
    };
    console.log('[ControlWidget] Sending command:', command); 
    socketService.emit('device-command', command);
  };

  const handleButtonClick = () => {
    sendCommand(control.valueToSend || '1'); 
  };

  const handleSliderChange = (e) => {
    const value = Number(e.target.value);
    setSliderValue(value);
  };
  
  const handleSliderRelease = () => {
    sendCommand(sliderValue);
  };

  const handleToggleChange = (e) => {
    const isChecked = e.target.checked;
    setToggleValue(isChecked);
    sendCommand(control.valueToSend !== undefined ? (isChecked ? control.valueToSend : '0') : isChecked); 
  };

  const renderControl = () => {
    switch (control.controlType) { 
      case 'button':
        return (
          // Apply CSS classes
          <button className="control-button" onClick={handleButtonClick}>
            {control.label || 'Button'}
          </button>
        );
      case 'slider':
        return (
          <div className="control-slider">
            <label htmlFor={`slider-${control._id}`}>{control.label || 'Slider'}: {sliderValue}</label>
            <input 
              id={`slider-${control._id}`} // Add id for label association
              type="range"
              min={control.min ?? 0} 
              max={control.max ?? 100} 
              value={sliderValue}
              onChange={handleSliderChange}
              onMouseUp={handleSliderRelease} 
              onTouchEnd={handleSliderRelease}
              className="slider-input"
            />
          </div>
        );
      case 'toggle':
        return (
            <div className="control-toggle">
                <label>
                    <input 
                      type="checkbox" 
                      checked={toggleValue}
                      onChange={handleToggleChange} 
                      className="toggle-checkbox"
                    />
                    <span className="toggle-label">{control.label || 'Toggle'}</span>
                </label>
            </div>
        );
      default:
        console.warn(`[ControlWidget] Unknown control type encountered: ${control.controlType}`, control);
        return <p>Unknown control type: {control.controlType}</p>;
    }
  };

  // Apply CSS class to the main container
  return (
    <div className="control-widget-container">
      {renderControl()}
    </div>
  );
};

export default ControlWidget;

