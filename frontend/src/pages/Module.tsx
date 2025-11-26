// frontend/src/pages/Module.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Course, Module as ModuleType, Lesson } from '../types/index.ts';
import '../styles/Module.css';

const Module: React.FC = () => {
  const { user } = useAuth();
  const { courseId, moduleId } = useParams<{ courseId: string; moduleId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [module, setModule] = useState<ModuleType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const loadModuleData = () => {
      try {
        const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        const foundCourse = allCourses.find((c: Course) => c.id === courseId);
        if (!foundCourse) {
          setError('Курс не найден');
          setLoading(false);
          return;
        }

        const foundModule = foundCourse.modules.find((m: ModuleType) => m.id === moduleId);
        if (!foundModule) {
          setError('Модуль не найден');
          setLoading(false);
          return;
        }

        setCourse(foundCourse);
        setModule(foundModule);
        setLoading(false);
      } catch (err) {
        console.error('Module.tsx: Ошибка при загрузке данных модуля:', err);
        setError('Ошибка при загрузке данных модуля');
        setLoading(false);
      }
    };

    loadModuleData();
  }, [user, courseId, moduleId, navigate]);

  const getLessonStatus = (lesson: Lesson, index: number) => {
    if (index === 0) {
      return lesson.completed ? 'completed' : 'available';
    }

    const previousLesson = module?.lessons[index - 1];
    if (previousLesson && previousLesson.completed) {
      return lesson.completed ? 'completed' : 'available';
    }
    return 'locked';
  };

  if (loading) return <div className="module-page">Загрузка модуля...</div>;
  if (error) return <div className="module-page" style={{ color: 'red' }}>Ошибка: {error}</div>;
  if (!module || !course) return <div className="module-page">Модуль не найден.</div>;

  return (
    <div className="module-page">
      <div className="container">
        {/* Красивая карточка заголовка модуля */}
        <div className="module-header-card">
          <div className="module-navigation">
            <Link to="/courses" className="btn btn-outline">
              Назад к курсам
            </Link>
            <h1 className="module-title">{module.title}</h1>
          </div>

          <p className="module-description">{module.description}</p>

          <div className="module-progress-wrapper">
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{ width: `${module.progress}%` }}
              ></div>
            </div>
            <span className="progress-text">{module.progress}% завершено</span>
          </div>
        </div>

        <div className="lessons-list">
          <h2>Уроки</h2>
          {module.lessons.map((lesson, index) => {
            const status = getLessonStatus(lesson, index);
            const isAvailable = status === 'available' || status === 'completed';

            return (
              <div key={lesson.id} className={`lesson-item ${status}`}>
                <div className="lesson-info">
                  <h3 className="lesson-title">{lesson.title}</h3>
                  <span className={`lesson-status status-${status}`}>
                    {status === 'completed' ? 'Завершено' : status === 'available' ? 'Доступно' : 'Заблокировано'}
                  </span>
                </div>
                <div className="lesson-actions">
                  {isAvailable ? (
                    <Link
                      to={`/course/${courseId}/module/${moduleId}/lesson/${lesson.id}`}
                      className="btn btn-primary"
                    >
                      {status === 'completed' ? 'Повторить' : 'Начать'}
                    </Link>
                  ) : (
                    <button className="btn btn-disabled" disabled>
                      Недоступно
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Module;