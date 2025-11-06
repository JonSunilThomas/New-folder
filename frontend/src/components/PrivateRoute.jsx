/*
================================================================================
File: /frontend/src/components/PrivateRoute.js
Description: A wrapper component that protects routes from unauthenticated access.
             If a user is not logged in, it redirects them to the login page.
================================================================================
*/
import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const PrivateRoute = () => {
  const { user, loading } = useContext(AuthContext);

  // If the context is still loading, don't render anything yet
  if (loading) {
    return <div>Loading...</div>; // Or a spinner component
  }

  // If the user is authenticated, render the child route (e.g., the dashboard).
  // The <Outlet /> component is a placeholder for the actual page component.
  // If not authenticated, redirect to the /login page.
  return user ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;
