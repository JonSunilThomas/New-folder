/*
================================================================================
File: /frontend/src/main.jsx
Description: The main entry point for the React application. It renders the
             root App component into the DOM.
================================================================================
*/
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// You can create a global CSS file for basic styles if needed
// import './assets/styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
