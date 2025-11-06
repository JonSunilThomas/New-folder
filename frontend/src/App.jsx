/*
================================================================================
File: /frontend/src/App.js
Description: The root component of the application. Sets up router and
             global context providers, including SocketProvider.
================================================================================
*/
import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
// --- Import SocketProvider ---
import { SocketProvider } from './context/SocketContext'; // Adjust path if needed
// ---
import LoginPage from './modules/auth/LoginPage';
import RegisterPage from './modules/auth/RegisterPage';
import PrivateRoute from './components/PrivateRoute';
import DashboardPage from './modules/dashboard/pages/DashboardPage';
import DeviceDetailPage from './modules/dashboard/pages/DeviceDetailPage';
import DeviceSettingsPage from './modules/dashboard/pages/DeviceSettingsPage';
import AnalyticsPage from './modules/analytics/AnalyticsPage';

function App() {
  return (
    <AuthProvider>
      {/* Wrap SocketProvider inside AuthProvider */}
      <SocketProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Private Routes Wrapper - Now inside SocketProvider */}
              <Route element={<PrivateRoute />}>
                {/* All routes inside here have access to AuthContext and SocketContext */}
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/devices/:id" element={<DeviceDetailPage />} />
                <Route path="/devices/:id/settings" element={<DeviceSettingsPage />} />
                <Route path="/analysis" element={<AnalyticsPage />} />
              </Route>

              {/* Redirect root path to the login page */}
              <Route path="/" element={<Navigate to="/login" />} />

            </Routes>
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
