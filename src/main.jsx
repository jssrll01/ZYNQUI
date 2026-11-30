import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './guard';
createRoot(document.getElementById('root')).render(<App />);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__zqInstall = e; window.dispatchEvent(new Event('zq-install')); });
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
