/*
================================================================================
File: /frontend/src/modules/auth/RegisterPage.js
Description: A visually styled page component for handling new user registration.
             (IMPROVED: Uses CSS classes for styling)
================================================================================
*/
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/api';
// Import shared CSS for auth pages
import './AuthPages.css';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/register', { username, email, password });
      alert('Registration successful! Please log in.'); // Give user feedback
      navigate('/login'); // Redirect to login page on success
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      setLoading(false); // Only set loading false on error
    }
  };

  return (
    // Apply CSS classes from AuthPages.css
    <div className="auth-page">
      <div className="auth-form-container">
        <h1 className="auth-title">Create an Account</h1>
        <p className="auth-subtitle">Get started with your IoT Dashboard</p>

        <form onSubmit={handleRegister}>
          {error && <p className="auth-error">{error}</p>}

          <div className="input-group">
            <label htmlFor="username" className="input-label">Username</label>
            <input
              type="text"
              id="username"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
               placeholder="Choose a username"
              required
            />
          </div>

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
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          <button type="submit" className="auth-button register-button" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="auth-link-text">
          Already have an account? <Link to="/login" className="auth-link">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;

