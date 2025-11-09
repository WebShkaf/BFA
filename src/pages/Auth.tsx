// frontend/src/pages/Auth.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types/index.ts';
import '../styles/Auth.css';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { name, email, password } = formData;

    try {
      let users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
      let user: User | null = null;

      if (isLogin) {
        user = users.find(u => u.email === email && u.password === password) || null;
        if (!user) {
          throw new Error('Неверный email или пароль');
        }
      } else {
        const userExists = users.some(u => u.email === email);
        if (userExists) {
          throw new Error('Пользователь с таким email уже существует');
        }

        const newUser: User = {
          id: `user_${Date.now()}`,
          name: name.trim(),
          email: email.trim(),
          password: password,
          role: 'student',
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        user = newUser;
      }

      if (user) {
        const fakeToken = `fake-jwt-token-${user.id}-${Date.now()}`;
        login(user, fakeToken);
        navigate('/courses');
      }
    } catch (err: any) {
      console.error("Ошибка аутентификации:", err);
      setError(err.message || 'Произошла ошибка. Пожалуйста, попробуйте снова.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="BackGround">
    <div className="auth-page">
      <div className="container">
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

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Обработка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
            </button>
          </form>

          <div className="auth-switch">
            <p>
              {isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="link-button"
              >
                {isLogin ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </p>
            {isLogin && (
              <a href="#" className="auth-forgot-password">
                Забыли пароль?
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
    </div>
  );

};

export default Auth;
