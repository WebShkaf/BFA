import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Импортируем хук для проверки
import Header from '../components/Header';
import Home from './Home';
import Auth from './Auth';
import Profile from './Profile';
import Courses from './Courses';
import Course from './Course';
import Module from './Module'; // Импортируем новый компонент
import Lesson from './Lesson';
import CreateCourse from './CreateCourse';
import NotFound from './NotFound';

// Импортируем новый компонент для игры
import UnityGame from './UnityGame'; // Убедись, что путь к файлу правильный

// Вспомогательные компоненты для защиты маршрутов
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) {
    return <div style={{ padding: '20px' }}>Загрузка...</div>;
  }
  return token ? <>{children}</> : <Navigate to="/auth" replace />;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courses"
              element={
                <ProtectedRoute>
                  <Courses />
                </ProtectedRoute>
              }
            />
            <Route
              path="/course/:courseId"
              element={
                <ProtectedRoute>
                  <Course />
                </ProtectedRoute>
              }
            />
            <Route
              path="/course/:courseId/module/:moduleId"
              element={
                <ProtectedRoute>
                  <Module />
                </ProtectedRoute>
              }
            />
            <Route
              path="/course/:courseId/module/:moduleId/lesson/:lessonId"
              element={
                <ProtectedRoute>
                  <Lesson />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-course"
              element={
                <ProtectedRoute>
                  <CreateCourse />
                </ProtectedRoute>
              }
            />
            {/* Маршрут для игры */}
            <Route
              path="/game"
              element={
                <ProtectedRoute>
                  <UnityGame />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;