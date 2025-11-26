// frontend/src/pages/Course.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Course as CourseType, Module } from '../types/index.ts';
import '../styles/Course.css';

const CoursePage: React.FC = () => {
  const { user } = useAuth();
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<CourseType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const loadCourseData = () => {
      try {
        const allCourses: CourseType[] = JSON.parse(localStorage.getItem('courses') || '[]');
        const foundCourse = allCourses.find((c: CourseType) => c.id === courseId);
        if (!foundCourse) {
          setError('Курс не найден');
          setLoading(false);
          return;
        }

        setCourse(foundCourse);
        setLoading(false);
      } catch (err) {
        console.error('Course.tsx: Ошибка при загрузке данных курса:', err);
        setError('Ошибка при загрузке данных курса');
        setLoading(false);
      }
    };

    loadCourseData();
  }, [user, courseId, navigate]);

  const getModuleStatus = (module: Module, index: number) => {
    if (index === 0) {
      if (module.progress === 100) return 'completed';
      if (module.progress > 0) return 'inProgress';
      return 'available';
    }

    const previousModule = course?.modules[index - 1];
    if (previousModule && previousModule.progress === 100) {
      if (module.progress === 100) return 'completed';
      if (module.progress > 0) return 'inProgress';
      return 'available';
    }
    return 'locked';
  };

  if (loading) return <div className="course-page">Загрузка курса...</div>;
  if (error) return <div className="course-page" style={{ color: 'red' }}>Ошибка: {error}</div>;
  if (!course) return <div className="course-page">Курс не найден.</div>;

  return (
    <div className="course-page">
      <div className="container">
        {/* Красивая карточка заголовка */}
        <div className="course-header-card">
          <div className="course-navigation">
            <Link to="/courses" className="btn btn-outline">
              Назад к курсам
            </Link>
            <h1 className="course-title">{course.title}</h1>
          </div>

          <p className="course-description">{course.description}</p>

          {course.coverUrl && (
            <div className="course-cover">
              <img src={course.coverUrl} alt={course.title} />
            </div>
          )}

          <div className="course-progress-wrapper">
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{ width: `${course.progress}%` }}
              ></div>
            </div>
            <span className="progress-text">{course.progress}% завершено</span>
          </div>
        </div>

        <div className="modules-list">
          <h2>Модули</h2>
          {course.modules.map((module, index) => {
            if (module.id === 'course_complete') return null;

            const status = getModuleStatus(module, index);
            const isAvailable = ['available', 'inProgress', 'completed'].includes(status);

            return (
              <div key={module.id} className={`module-item ${status}`}>
                <div className="module-info">
                  <h3 className="module-title">{module.title}</h3>
                  <p className="module-description">{module.description}</p>
                  <span className={`module-status status-${status}`}>
                    {status === 'completed'
                      ? 'Завершено'
                      : status === 'inProgress'
                      ? 'В процессе'
                      : status === 'available'
                      ? 'Доступно'
                      : 'Заблокировано'}
                  </span>
                </div>
                <div className="module-actions">
                  {isAvailable ? (
                    <Link
                      to={`/course/${courseId}/module/${module.id}`}
                      className="btn btn-primary"
                    >
                      {status === 'completed' ? 'Повторить' : status === 'inProgress' ? 'Продолжить' : 'Начать'}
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

export default CoursePage;