/*
================================================================================
File: /frontend/src/modules/dashboard/components/ControlConfigurator.js
Description: A form component that allows users to create and configure
             new control widgets for their devices.
             (FIXED: Added import for Button component)
================================================================================
*/
import React, { useState } from 'react';
// --- FIX: Import the Button component ---
import Button from '../../../components/Button'; // Adjust path if needed
// --- End FIX ---

// Assuming form-input class is defined globally or in parent CSS

const ControlConfigurator = ({ device, onSave, formClassName = '' }) => {
  const [selectedControlType, setSelectedControlType] = useState('button');
  const [label, setLabel] = useState('');
  const [commandKey, setCommandKey] = useState('');
  const [min, setMin] = useState(0);
  const [max, setMax] = useState(100);
  const [valueToSend, setValueToSend] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const newControl = {
      controlType: selectedControlType,
      label,
      commandKey,
    };
    if (selectedControlType === 'slider') {
      newControl.min = min;
      newControl.max = max;
    } else {
       newControl.valueToSend = valueToSend || (selectedControlType === 'button' ? '1' : 'true');
    }

    // console.log('ControlConfigurator handleSubmit - newControl object:', newControl);

    onSave(newControl);
    // Reset form
    setLabel('');
    setCommandKey('');
    setValueToSend('');
  };

  return (
    <form onSubmit={handleSubmit} className={`control-configurator-form ${formClassName}`}>
      <h4>Add New Control</h4>
      {/* Apply form-group and form-label classes */}
      <div className="form-group">
        <label className="form-label">Control Type:</label>
        <select
          value={selectedControlType}
          onChange={(e) => setSelectedControlType(e.target.value)}
          className="form-input" // Use consistent input style
        >
          <option value="button">Button</option>
          <option value="slider">Slider</option>
          <option value="toggle">Toggle</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Label:</label>
        <input
          type="text"
          placeholder="e.g., 'Turn On/Off'"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          required
          className="form-input"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Command Key:</label>
        <input
          type="text"
          placeholder="e.g., 'motorState'"
          value={commandKey}
          onChange={(e) => setCommandKey(e.target.value)}
          required
          className="form-input"
        />
      </div>

      {selectedControlType === 'slider' ? (
        <>
          <div className="form-group">
            <label className="form-label">Minimum Value:</label>
            <input
              type="number"
              value={min}
              onChange={(e) => setMin(Number(e.target.value))}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Maximum Value:</label>
            <input
              type="number"
              value={max}
              onChange={(e) => setMax(Number(e.target.value))}
              className="form-input"
            />
          </div>
        </>
      ) : (
         <div className="form-group">
             <label className="form-label">Value to Send:</label>
             <input
                 type="text"
                 placeholder={selectedControlType === 'button' ? "e.g., 1 or ON" : "e.g., true or 1"}
                 value={valueToSend}
                 onChange={(e) => setValueToSend(e.target.value)}
                 className="form-input"
             />
             <small style={{ color: '#888', display: 'block', marginTop: '5px' }}>
               (Optional) Value sent when button clicked or toggle turned on. Defaults to '1' or 'true'. '0' or 'false' sent on toggle off.
             </small>
         </div>
      )}

      {/* Use the imported Button component */}
      <Button type="submit" variant="primary" style={{ marginTop: '10px' }}>Save Control</Button>
    </form>
  );
};

export default ControlConfigurator;

