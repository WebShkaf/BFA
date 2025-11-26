import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Course } from '../types/index.ts';
import { DEFAULT_COURSES } from '../data/defaultCourses'; // <-- импорт
import '../styles/Courses.css'; // <-- РАСКОММЕНТИРОВАНО

// --- НОВЫЙ DEFAULT_COURSES с ОДНИМ курсом и МОДУЛЯМИ ---

// --- ---

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  // const isAdmin = user?.role === 'admin';
  const isAdmin = true; // Временно true для всех

  useEffect(() => {
    const loadCourses = () => {
      try {
        const savedCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');

        if (savedCourses.length === 0) {
          localStorage.setItem('courses', JSON.stringify(DEFAULT_COURSES));
          setCourses(DEFAULT_COURSES);
        } else {
          // Убираем второй курс, если он есть
          const filteredCourses = savedCourses.filter(course => course.id !== '2');
          setCourses(filteredCourses);
          // Если удалили, сохраним обновлённый список
          if (filteredCourses.length !== savedCourses.length) {
            localStorage.setItem('courses', JSON.stringify(filteredCourses));
          }
        }
      } catch (err) {
        console.error('Ошибка при загрузке курсов:', err);
        localStorage.setItem('courses', JSON.stringify(DEFAULT_COURSES));
        setCourses(DEFAULT_COURSES);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  if (!user) {
    window.location.href = '/auth';
    return null;
  }

  if (loading) {
    return <div className="courses-page">Загрузка курсов...</div>;
  }

  let filteredCourses = courses;
  if (search) {
    filteredCourses = filteredCourses.filter(course =>
      course.title.toLowerCase().includes(search.toLowerCase()) ||
      course.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  if (filter === 'in_progress') {
    filteredCourses = filteredCourses.filter(course => course.progress > 0 && course.progress < 100);
  } else if (filter === 'completed') {
    filteredCourses = filteredCourses.filter(course => course.progress === 100);
  } else if (filter === 'not_started') {
    filteredCourses = filteredCourses.filter(course => course.progress === 0);
  }

  return (
    <div className="courses-page">
      <div className="container">
        <div className="courses-header">
          <h1 className="courses-title">Мои курсы</h1>
          {isAdmin && (
            <Link to="/courses/create" className="btn btn-primary">
              Создать курс
            </Link>
          )}
        </div>

        <div className="courses-controls">
          <input
            type="text"
            placeholder="Поиск курсов..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="courses-search"
          />
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="courses-filter"
          >
            <option value="all">Все курсы</option>
            <option value="not_started">Не начаты</option>
            <option value="in_progress">В процессе</option>
            <option value="completed">Завершены</option>
          </select>
        </div>

        {filteredCourses.length === 0 ? (
          <p className="courses-empty">Курсов не найдено.</p>
        ) : (
          <div className="courses-grid">
            {filteredCourses.map(course => (
              <Link to={`/course/${course.id}`} key={course.id} className="course-card card">
                {course.coverUrl ? (
                  <img
                    src={course.coverUrl}
                    className="course-cover-image"
                  />
                ) : (
                  <div className="course-cover-placeholder">
                    <span>Нет обложки</span>
                  </div>
                )}
                <div className="course-info">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  <div className="course-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${course.progress}%` }}
                      ></div>
                    </div>
                    <span className="progress-text">{course.progress}%</span>
                  </div>
                  <button className="btn btn-outline">
                    Открыть
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}