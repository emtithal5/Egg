import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/tajawal/800.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/aref-ruqaa/arabic-400.css';
import '@fontsource/aref-ruqaa/arabic-700.css';
import './styles.css';
import App from './App.jsx';

// في نسخة المعاينة فقط: الإطار لا يسمح بنوافذ التأكيد، فتُقبل تلقائيًا
if (__DEMO__) { try { window.confirm = () => true; window.alert = () => {}; window.prompt = () => null; } catch { /* */ } }

createRoot(document.getElementById('root')).render(<App />);
