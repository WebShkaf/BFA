// frontend/src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';

// --- ТИП ДЛЯ ПОЛЬЗОВАТЕЛЯ ---
// Убедись, что тип User определён в ../types
import { User } from '../types';
// --- ---

// --- ТИП ДЛЯ КОНТЕКСТА АУТЕНТИФИКАЦИИ ---
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  loading: boolean; // Состояние загрузки при инициализации контекста
}
// --- ---

// --- СОЗДАНИЕ КОНТЕКСТА ---
const AuthContext = createContext<AuthContextType | undefined>(undefined);
// --- ---

// --- ТИП ДЛЯ ПРОВАЙДЕРА ---
interface AuthProviderProps {
  children: React.ReactNode;
}
// --- ---

// --- КОМПОНЕНТ-ПРОВАЙДЕР ---
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // Начинаем в состоянии загрузки

  // --- ЭФФЕКТ ДЛЯ ЗАГРУЗКИ ДАННЫХ ПРИЛОЖЕНИЯ ---
  useEffect(() => {
    // При монтировании компонента (при первой загрузке приложения)
    // пытаемся получить данные пользователя и токен из localStorage
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedUser && storedToken) {
      try {
        // Если данные найдены, пытаемся их распарсить
        const parsedUser: User = JSON.parse(storedUser);
        // Устанавливаем состояние контекста
        setUser(parsedUser);
        setToken(storedToken);
      } catch (error) {
        // Если данные повреждены, удаляем их из localStorage
        console.error('Ошибка при загрузке данных пользователя из localStorage:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    // Завершаем состояние загрузки
    setLoading(false);
  }, []); // Пустой массив зависимостей означает, что эффект выполнится только один раз
  // --- ---

  // --- ФУНКЦИЯ ДЛЯ ВХОДА ---
  const login = (userData: User, token: string) => {
    // Сохраняем данные пользователя и токен в состоянии контекста
    setUser(userData);
    setToken(token);
    // Сохраняем данные пользователя и токен в localStorage для персистентности
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
  };
  // --- ---

  // --- ФУНКЦИЯ ДЛЯ ВЫХОДА ---
  const logout = () => {
    // Очищаем состояние контекста
    setUser(null);
    setToken(null);
    // Удаляем данные пользователя и токен из localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    // В реальном приложении здесь также можно было бы сделать вызов API для инвалидации токена на бэкенде
  };
  // --- ---

  // --- ЗНАЧЕНИЕ КОНТЕКСТА ---
  const contextValue: AuthContextType = {
    user,
    token,
    login,
    logout,
    loading,
  };
  // --- ---

  // --- РЕНДЕР ПРОВАЙДЕРА ---
  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
  // --- ---
};
// --- КОНЕЦ КОМПОНЕНТА-ПРОВАЙДЕРА ---

// --- ХУК ДЛЯ ИСПОЛЬЗОВАНИЯ КОНТЕКСТА ---
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('Хук useAuth должен использоваться внутри компонента AuthProvider');
  }
  return context;
};
// --- ---
