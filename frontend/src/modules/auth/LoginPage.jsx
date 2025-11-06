/*
================================================================================
File: /frontend/src/modules/auth/LoginPage.js
Description: A visually styled page component for handling user login.
             (IMPROVED: Uses CSS classes for styling)
================================================================================
*/
import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
// Import shared CSS for auth pages
import './AuthPages.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const { user, login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      // Navigate inside try block after successful login
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      setLoading(false); // Only set loading false on error
    }
    // Remove setLoading(false) here if navigate happens, component might unmount
  };

  return (
    // Apply CSS classes from AuthPages.css
    <div className="auth-page">
      <div className="auth-form-container">
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Log in to your IoT Dashboard</p>

        <form onSubmit={handleLogin}>
          {error && <p className="auth-error">{error}</p>}

          <div className="input-group">
            <label htmlFor="email" className="input-label">Email Address</label>
            <input
              type="email"
              id="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password" className="input-label">Password</label>
            <input
              type="password"
              id="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="auth-button login-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-link-text">
          Don't have an account? <Link to="/register" className="auth-link">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

