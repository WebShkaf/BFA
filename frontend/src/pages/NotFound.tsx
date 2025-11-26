// frontend/src/pages/Auth.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// --- ИМПОРТИРУЕМ useAuth из контекста ---
import { useAuth } from '../contexts/AuthContext';
// --- ---
import '../styles/Auth.css';

// Тип для данных пользователя (уже определён в types)
// type UserData = { ... };

const Auth = () => {
  // --- ИСПОЛЬЗУЕМ НОВЫЙ useAuth ---
  const { login } = useAuth(); // Получаем функцию login из контекста
  // --- ---
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isLogin) {
      // --- ЛОГИКА ВХОДА ---
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find((u: any) => u.email === formData.email);

      if (user && user.password === formData.password) {
        // --- ВМЕСТО localStorage, используем login из контекста ---
        login({ name: user.name, email: user.email, role: user.role }, 'fake-jwt-token-for-demo');
        // localStorage.setItem('user', JSON.stringify({ name: user.name, email: user.email }));
        // localStorage.setItem('token', 'fake-jwt-token-for-demo');
        // --- ---
        navigate('/courses');
      } else {
        setError('Неверный email или пароль');
      }
      return;
    }

    // --- ЛОГИКА РЕГИСТРАЦИИ ---
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = existingUsers.some((u: any) => u.email === formData.email);

    if (userExists) {
      setError('Пользователь с таким email уже существует');
      return;
    }

    const newUser: any = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: 'student', // Назначаем роль по умолчанию
    };

    const updatedUsers = [...existingUsers, newUser];
    localStorage.setItem('users', JSON.stringify(updatedUsers));

    // --- ВМЕСТО localStorage, используем login из контекста ---
    login({ name: newUser.name, email: newUser.email, role: newUser.role }, 'fake-jwt-token-for-demo-new-user');
    // localStorage.setItem('user', JSON.stringify({ name: newUser.name, email: newUser.email }));
    // localStorage.setItem('token', 'fake-jwt-token-for-demo-new-user');
    // --- ---
    navigate('/courses');
  };

  return (
    <div className="auth-page">
      <div className="auth-container card">
        <h2 className="auth-title">{isLogin ? 'Вход в систему' : 'Создайте аккаунт'}</h2>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name">Имя</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required={!isLogin}
                placeholder="Введите ваше имя"
              />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="email">Email / Логин</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Введите email"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Введите пароль"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            {isLogin ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
        <div className="auth-switch">
          <p>
            {isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
            <button onClick={() => setIsLogin(!isLogin)} className="link-button">
              {isLogin ? 'Зарегистрироваться' : 'Войти'}
            </button>
          </p>
          {isLogin && (
            <a href="#" className="auth-forgot-password">Забыли пароль?</a>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;