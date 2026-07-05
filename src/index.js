import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { Toaster } from 'react-hot-toast';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#161b22',
          color: '#ffffff',
          border: '1px solid #30363d',
          borderRadius: '8px',
          fontSize: '0.85rem',
        },
      }}
    />
  </React.StrictMode>
);