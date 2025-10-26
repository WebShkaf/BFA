// frontend/src/components/Header.tsx
import React from 'react';
import { Link } from 'react-router-dom';
// --- ИМПОРТИРУЕМ ХУК АУТЕНТИФИКАЦИИ ---
import { useAuth } from '../contexts/AuthContext';
// --- ИМПОРТИРУЕМ СТИЛИ ---
import '../styles/Header.css';
import logo from '../assets/images/test.png'

const Header = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    // window.location.href = '/auth'; // Можно использовать navigate, если он есть в useAuth
  };

  return (
    <header className="header">
      <div className="container header-container">
        {/* Навигация слева */}
        <nav className="nav nav-left">
          {user && <Link to="/courses" className="nav-link">Курсы</Link>}
          {/* <Link to="/forum" className="nav-link">Форум</Link> */}
        </nav>

        {/* Логотип по центру */}
        <div className="header-logo">
          <Link to="/" className="logo-link">
            {/* Используем путь относительно public */}
            <img src={logo} alt="Build&Fly Academy" className="logo-image" />
            {/* Или если PNG: src="/assets/images/logo.png" */}
          </Link>
        </div>

        {/* Профиль/Вход справа */}
        <nav className="nav nav-right">
          {user ? (
            <>
              <Link to="/profile" className="nav-link profile-link">
                {user.name.charAt(0).toUpperCase()}
              </Link>
              <button onClick={handleLogout} className="btn btn-outline">
                Выйти
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary">
              Войти
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
