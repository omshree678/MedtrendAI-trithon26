import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// ... any other css or imports you have

// ✅ ADD THIS LINE: This runs your i18n configuration before React loads
import './i18n/i18n'; 

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);