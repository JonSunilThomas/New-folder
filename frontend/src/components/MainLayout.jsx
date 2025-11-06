/*
================================================================================
File: /frontend/src/components/MainLayout.jsx
Description: A reusable layout component providing the sidebar, header, and
             main content structure for authenticated pages.
             (UPDATED: Right-aligned header buttons by adding a title element)
================================================================================
*/
import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
// Import the dashboard styles which define the layout classes
import '../modules/dashboard/pages/DashboardPage.css'; 

// Assume Modal and Button components exist
import Modal from './Modal'; 
import Button from './Button'; 

const MainLayout = ({ children, openAddDeviceModal, openNewGroupModal, pageTitle = "Overview" }) => { // Added pageTitle prop
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation(); // Hook to get the current path

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Helper to determine if a link is active
  const isActive = (path) => location.pathname === path;

  return (
    <div className="dashboard-layout">
      {/* --- Sidebar --- */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title">IoT Platform</h2>
        </div>
        <nav className="sidebar-nav">
            {/* Icons removed */}
            <Link to="/dashboard" className={`sidebar-link ${isActive('/dashboard') ? 'active' : ''}`}>
              Dashboard
            </Link>
            <Link to="/analysis" className={`sidebar-link ${isActive('/analysis') ? 'active' : ''}`}>
              Analytics
            </Link>
            {/* Add other navigation links here */}
        </nav>
         <div className="sidebar-footer">
             <span className="user-info">Logged in as: {user?.username || 'User'}</span>
         </div>
      </aside>

      {/* --- Main Content --- */}
      <main className="main-content">
        <header className="main-header">
          {/* --- FIX: Uncommented and added dynamic title --- */}
          <h1 className="main-title">{pageTitle}</h1> 
          {/* --- END FIX --- */}
          <div className="header-actions">
            {/* Conditionally render buttons based on props */}
            {openAddDeviceModal && (
              <button className="header-button primary" onClick={openAddDeviceModal}>
                  {/* Icon removed */}
                  Add Device
              </button>
            )}
             {openNewGroupModal && (
              <button className="header-button secondary" onClick={openNewGroupModal}>
                 {/* Icon removed */}
                 New Group
              </button>
             )}
            <button onClick={handleLogout} className="header-button danger">
                {/* Icon removed */}
                Logout
            </button>
          </div>
        </header>

        {/* Render the specific page content passed as children */}
        <div className="content-area">
            {children}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;

