// frontend/src/pages/App.tsx
import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
// --- ИМПОРТИРУЕМ AuthProvider и useAuth ---
import { AuthProvider, useAuth } from '../contexts/AuthContext'; // Импортируем useAuth сразу
// --- ИМПОРТИРУЕМ Header ---
import Header from '../components/Header';
// --- ИМПОРТИРУЕМ СТРАНИЦЫ ---
import Home from './Home';
import AuthPage from './Auth'; // Переименовал локально, чтобы не путать с контекстом
import Profile from './Profile';
import CoursesPage from './Courses'; // Переименовал локально
import CoursePage from './Course'; // Переименовал локально
import BlockPage from './Block'; // Универсальная страница блока
import CreateCoursePage from './CreateCourse';
import NotFound from './NotFound';
// --- ---


// --- Вспомогательные компоненты для защиты маршрутов ---
// Определяем их ПОСЛЕ импорта useAuth

/**
 * Компонент для защиты маршрутов, доступных только авторизованным пользователям.
 */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth(); // Теперь useAuth доступен

  if (loading) {
    return <div style={{ padding: '20px' }}>Загрузка...</div>;
  }

  return token ? <>{children}</> : <Navigate to="/auth" replace />;
};

/**
 * Компонент для защиты маршрутов, доступных только администраторам.
 * Пока что временно делаем доступным всем, как обсуждали.
 * Если захотите вернуть проверку, раскомментируйте соответствующие строки.
 */
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth(); // Теперь useAuth доступен
  // const isAdmin = user?.role === 'admin'; // Раскомментировать для проверки роли

  if (loading) {
    return <div style={{ padding: '20px' }}>Загрузка...</div>;
  }

  // Временно разрешаем всем
  // return isAdmin ? <>{children}</> : <Navigate to="/courses" replace />;
  return <>{children}</>; // Разрешаем всем
};
// --- ---


/**
 * Основной компонент приложения.
 */
export default function App() {
  return (
    // --- ОБОРАЧИВАЕМ ВСЁ ПРИЛОЖЕНИЕ В AuthProvider ---
    <AuthProvider>
      {/* --- ИСПОЛЬЗУЕМ BrowserRouter ДЛЯ МАРШРУТИЗАЦИИ --- */}
      <Router>
        <div className="app">
          {/* --- HEADER ОТОБРАЖАЕТСЯ НА ВСЕХ СТРАНИЦАХ --- */}
          <Header />
          {/* --- ОСНОВНОЕ СОДЕРЖИМОЕ --- */}
          <main>
            {/* --- ОПРЕДЕЛЯЕМ МАРШРУТЫ --- */}
            <Routes>
              {/* --- ГЛАВНАЯ СТРАНИЦА --- */}
              <Route path="/" element={<Home />} />

              {/* --- АУТЕНТИФИКАЦИЯ --- */}
              <Route path="/auth" element={<AuthPage />} />

              {/* --- ПРОФИЛЬ (ЗАЩИЩЕННЫЙ МАРШРУТ) --- */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* --- СПИСОК КУРСОВ (ЗАЩИЩЕННЫЙ МАРШРУТ) --- */}
              <Route
                path="/courses"
                element={
                  <ProtectedRoute>
                    <CoursesPage />
                  </ProtectedRoute>
                }
              />

              {/* --- СТРАНИЦА КОНКРЕТНОГО КУРСА (ЗАЩИЩЕННЫЙ МАРШРУТ) --- */}
              <Route
                path="/course/:id" // Параметр :id будет доступен в CoursePage через useParams
                element={
                  <ProtectedRoute>
                    <CoursePage />
                  </ProtectedRoute>
                }
              />

              {/* --- УНИВЕРСАЛЬНАЯ СТРАНИЦА БЛОКА КУРСА (ЗАЩИЩЕННЫЙ МАРШРУТ) --- */}
              <Route
                path="/course/:courseId/block/:blockId" // Параметры :courseId и :blockId
                element={
                  <ProtectedRoute>
                    <BlockPage />
                  </ProtectedRoute>
                }
              />

              {/* --- КОНСТРУКТОР КУРСОВ (ЗАЩИЩЕННЫЙ МАРШРУТ, ВРЕМЕННО ДОСТУПЕН ВСЕМ) --- */}
              <Route
                path="/courses/create"
                element={
                  // <AdminRoute> // Временно убираем AdminRoute
                    <ProtectedRoute> {/* Но оставляем ProtectedRoute */}
                      <CreateCoursePage />
                    </ProtectedRoute>
                  // </AdminRoute>
                }
              />

              {/* --- 404 СТРАНИЦА --- */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            {/* --- КОНЕЦ ОПРЕДЕЛЕНИЯ МАРШРУТОВ --- */}
          </main>
        </div>
      </Router>
      {/* --- КОНЕЦ BrowserRouter --- */}
    </AuthProvider>
  );
}
