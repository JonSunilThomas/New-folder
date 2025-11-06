/*
================================================================================
File: /frontend/src/modules/dashboard/pages/DashboardPage.js
Description: Main dashboard page, now using the MainLayout component.
================================================================================
*/
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Link removed, handled in Layout
import api from '../../../api/api';
import Group from '../components/Group';
import Modal from '../../../components/Modal'; 
import Button from '../../../components/Button'; 
// --- ADD THIS LINE ---
import MainLayout from '../../../components/MainLayout'; 
// --- END ---
// Import styles specific to this page content (if any)
import './DashboardPage.css'; 

const DashboardPage = () => {
  // AuthContext removed, handled in Layout
  const navigate = useNavigate(); 
  
  const [groups, setGroups] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  
  const [newGroupName, setNewGroupName] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDeviceType, setNewDeviceType] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');

  // --- fetchData and other handlers remain the same ---
  const fetchData = async () => { 
    try {
      setLoading(true);
      const [groupsRes, devicesRes] = await Promise.all([
        api.get('/api/groups'),
        api.get('/api/devices')
      ]);
      setGroups(groupsRes.data);
      setDevices(devicesRes.data);
      if (groupsRes.data.length > 0 && !selectedGroupId) { 
        setSelectedGroupId(groupsRes.data[0]._id);
      }
      setError('');
    } catch (err) {
      setError('Failed to fetch data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { fetchData(); }, []); 

  const handleCreateGroup = async (e) => { 
    e.preventDefault();
    if (!newGroupName) return;
    try {
        const { data } = await api.post('/api/groups', { name: newGroupName });
        setGroups(prevGroups => [...prevGroups, data]);
        if (!selectedGroupId) { 
             setSelectedGroupId(data._id);
        }
        setNewGroupName('');
        setIsGroupModalOpen(false);
    } catch (err) {
        alert('Failed to create group.');
        console.error(err);
    }
   };

  const handleAddDevice = async (e) => { 
    e.preventDefault();
    if (!newDeviceType || !selectedGroupId) {
        alert('Please select a group and enter a device type.');
        return;
    }
    try {
        const { data } = await api.post('/api/devices', {
            name: newDeviceName,
            deviceType: newDeviceType,
            groupId: selectedGroupId
        });
        await fetchData(); 
        setNewDeviceName('');
        setNewDeviceType('');
        setIsDeviceModalOpen(false);
        console.log('Device created successfully! Credentials:', data.credentials);
        alert(`Device created successfully!\n\nCredentials:\nDevice ID: ${data.deviceId}\nUsername: ${data.credentials.username}\nPassword: ${data.credentials.password}\n\n(Note: Store this password securely, it won't be shown again)`);
    } catch (err) {
        alert('Failed to add device.');
        console.error(err);
    }
   };
  // --- END handlers ---

  return (
    // --- WRAP with MainLayout and pass modal functions ---
    <MainLayout 
        openAddDeviceModal={() => setIsDeviceModalOpen(true)} 
        openNewGroupModal={() => setIsGroupModalOpen(true)}
    >
        {/* Specific content for the Dashboard page goes inside */}
        <h1 className="main-title">Dashboard Overview</h1> 

        {loading && <p className="loading-text">Loading dashboard...</p>}
        {error && <p className="error-text">{error}</p>}
        
        {!loading && !error && (
          <div className="groups-grid">
            {groups.length > 0 ? (
              groups.map(group => (
                <Group key={group._id} group={group} devices={devices} />
              ))
            ) : (
              <div className="no-groups-message">
                <p>You haven't created any groups yet.</p>
                <button className="header-button primary" style={{marginTop: '1rem'}} onClick={() => setIsGroupModalOpen(true)}>
                    Create Your First Group
                </button>
              </div>
            )}
          </div>
        )}

      {/* Modals remain within the page component */}
      <Modal isOpen={isGroupModalOpen} onClose={() => setIsGroupModalOpen(false)}>
        <h2>Create New Group</h2>
        <form onSubmit={handleCreateGroup} className="modal-form">
           <div className="form-group">
                <label htmlFor="groupName" className="form-label">Group Name</label>
                <input
                    type="text"
                    id="groupName"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="form-input"
                    required
                />
            </div>
            <div className="modal-actions">
                <Button type="button" variant="secondary" onClick={() => setIsGroupModalOpen(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Create Group</Button>
            </div>
        </form>
      </Modal>

      <Modal isOpen={isDeviceModalOpen} onClose={() => setIsDeviceModalOpen(false)}>
        <h2>Add New Device</h2>
        <form onSubmit={handleAddDevice} className="modal-form">
           <div className="form-group">
                <label htmlFor="deviceName" className="form-label">Device Name (Optional)</label>
                <input
                    type="text"
                    id="deviceName"
                    value={newDeviceName}
                    onChange={(e) => setNewDeviceName(e.target.value)}
                    className="form-input"
                     placeholder="e.g., Living Room Lamp"
                />
            </div>
            <div className="form-group">
                <label htmlFor="deviceType" className="form-label">Device Type</label>
                <input
                    type="text"
                    id="deviceType"
                    placeholder="e.g., smart-light, temp-sensor"
                    value={newDeviceType}
                    onChange={(e) => setNewDeviceType(e.target.value)}
                    className="form-input"
                    required
                />
            </div>
            <div className="form-group">
                <label htmlFor="groupId" className="form-label">Group</label>
                <select
                    id="groupId"
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    className="form-input"
                    required
                >
                    <option value="" disabled>-- Select a Group --</option>
                    {groups.map(group => (
                        <option key={group._id} value={group._id}>{group.name}</option>
                    ))}
                </select>
            </div>
            <div className="modal-actions">
                 <Button type="button" variant="secondary" onClick={() => setIsDeviceModalOpen(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Add Device</Button>
            </div>
        </form>
      </Modal>
    {/* --- END Wrapper --- */}
    </MainLayout> 
  );
};

export default DashboardPage;

