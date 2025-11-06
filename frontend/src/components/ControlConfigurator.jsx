/*
================================================================================
File: /frontend/src/modules/dashboard/components/ControlConfigurator.js
Description: A form component that allows users to create and configure
             new control widgets for their devices.
             (DEBUG: Added console.log to check payload before sending)
================================================================================
*/
import React, { useState } from 'react';

const ControlConfigurator = ({ device, onSave }) => {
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

    // --- DEBUG LOG: Check the object right before calling onSave ---
    console.log('ControlConfigurator handleSubmit - newControl object:', newControl);
    // --- END DEBUG LOG ---

    onSave(newControl);

    // Reset form
    setLabel('');
    setCommandKey('');
    setValueToSend('');
  };

  return (
    <form onSubmit={handleSubmit} style={{ border: '1px solid #ddd', padding: '15px', marginTop: '15px' }}>
      <h4>Add New Control</h4>
      <div>
        <label>Control Type:</label>
        <select value={selectedControlType} onChange={(e) => setSelectedControlType(e.target.value)}>
          <option value="button">Button</option>
          <option value="slider">Slider</option>
          <option value="toggle">Toggle</option> 
        </select>
      </div>
      <div>
        <label>Label:</label>
        <input
          type="text"
          placeholder="e.g., 'Turn On/Off'"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          required
        />
      </div>
      <div>
        <label>Command Key:</label>
        <input
          type="text"
          placeholder="e.g., 'motorState'"
          value={commandKey}
          onChange={(e) => setCommandKey(e.target.value)}
          required
        />
      </div>

      {selectedControlType === 'slider' ? (
        <>
          <div>
            <label>Minimum Value:</label>
            <input
              type="number"
              value={min}
              onChange={(e) => setMin(Number(e.target.value))}
            />
          </div>
          <div>
            <label>Maximum Value:</label>
            <input
              type="number"
              value={max}
              onChange={(e) => setMax(Number(e.target.value))}
            />
          </div>
        </>
      ) : (
         <div>
             <label>Value to Send:</label>
             <input
                 type="text"
                 placeholder={selectedControlType === 'button' ? "e.g., 1 or ON" : "e.g., true or 1"}
                 value={valueToSend}
                 onChange={(e) => setValueToSend(e.target.value)}
             />
         </div>
      )}

      <button type="submit" style={{ marginTop: '10px' }}>Save Control</button>
    </form>
  );
};

export default ControlConfigurator;

