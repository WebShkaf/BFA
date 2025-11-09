// frontend/src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './pages//App';
import './styles/globals.css'; // Импортируем глобальные стили

// --- ОБОРАЧИВАЕМ App В AuthProvider ---
import { AuthProvider } from './contexts/AuthContext'; // Импортируем провайдер

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* --- AuthProvider ДОЛЖЕН БЫТЬ ЗДЕСЬ --- */}
    <AuthProvider>
      <App />
    </AuthProvider>
    {/* --- --- */}
  </React.StrictMode>,
);