// frontend/src/pages/Course.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { type Course, CourseBlock } from '../types';
import '../styles/Course.css'; // Импортируем стили

// --- ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ ДЛЯ ОПРЕДЕЛЕНИЯ СТАТУСА БЛОКА ---
// Изменяем логику: ВСЕГДА возвращаем 'available'
const getBlockStatus = (index: number, courseProgress: number, totalBlocks: number): 'completed' | 'available' | 'inProgress' | 'locked' => {
  // --- НОВАЯ ЛОГИКА: ВСЕ БЛОКИ ДОСТУПНЫ ---
  return 'available';
  // --- ---
};
// --- ---

// --- СТИЛИ ДЛЯ СТАТУСОВ ---
const statusStyles: Record<string, React.CSSProperties> = {
  completed: { color: 'var(--success)', fontWeight: 'bold' },
  available: { color: 'var(--primary)', fontWeight: 'bold' },
  inProgress: { color: '#ffcc00', fontWeight: 'bold' },
  locked: { color: '#ccc' },
};

const statusText: Record<string, string> = {
  completed: 'Пройдено',
  available: 'Доступно',
  inProgress: 'В процессе',
  locked: 'Недоступно',
};
// --- ---

export default function Course() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCourse = () => {
      try {
        const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        const foundCourse = allCourses.find(c => c.id === id);
        setCourse(foundCourse || null);
      } catch (err) {
        console.error('Ошибка при загрузке курса:', err);
        setError('Ошибка загрузки курса');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadCourse();
    } else {
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return <div className="course-page">Загрузка курса...</div>;
  }

  if (error) {
    return <div className="course-page error">{error}</div>;
  }

  if (!course) {
    return <div className="course-page">Курс не найден</div>;
  }

  const totalBlocks = course.blocks.length;

  return (
    <div className="course-page">
      <div className="container">
        {/* Прогресс-бар курса */}
        <div className="course-progress-overview card">
          <h2>Прогресс по курсу: {course.title}</h2>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${course.progress}%` }}
            ></div>
          </div>
          <span className="progress-text">{course.progress}%</span>
        </div>

        {/* Заголовок и описание курса */}
        <div className="course-header card">
          {course.coverUrl && (
            <img
              src={course.coverUrl}
              alt={course.title}
              className="course-cover-image"
            />
          )}
          <div className="course-header-info">
            <h1>{course.title}</h1>
            <p className="course-description">{course.description}</p>
          </div>
        </div>

        {/* Список модулей курса */}
        <div className="course-content">
          <h2 className="course-modules-title">Модули курса</h2>
          <div className="course-modules-list">
            {course.blocks.map((block, index) => {
              // --- ИСПОЛЬЗУЕМ НОВУЮ ФУНКЦИЮ getBlockStatus ---
              const status = getBlockStatus(index, course.progress, totalBlocks);
              // --- ---
              return (
                <Link
                  to={`/course/${course.id}/block/${block.id}`} // <-- ВАЖНО: Правильный маршрут
                  key={block.id}
                  className={`course-module-item card ${status === 'locked' ? 'locked' : ''}`}
                  style={{
                    opacity: status === 'locked' ? 0.6 : 1,
                    pointerEvents: status === 'locked' ? 'none' : 'auto',
                    cursor: status === 'locked' ? 'not-allowed' : 'pointer',
                  }}
                >
                  <div className="course-module-info">
                    <span className="course-module-title">{block.title}</span>
                    <span className="course-module-status" style={statusStyles[status]}>
                      {statusText[status]}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Навигация */}
        <div className="course-navigation">
          <Link to="/courses" className="btn btn-outline">
            Назад к курсам
          </Link>
        </div>
      </div>
    </div>
  );
}
