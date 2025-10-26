// frontend/src/pages/Courses.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Course } from '../types';
import '../styles/Courses.css'; // Импортируем стили
import Add from '../assets/images/Add.png';


// --- ПРЕДОПРЕДЕЛЁННЫЙ СПИСОК КУРСОВ (если localStorage пуст) ---
// ВАЖНО: Здесь только ОДИН курс
const DEFAULT_COURSES: Course[] = [
  {
    id: '1',
    title: 'Основы дронов',
    description: 'Сборка и управление',
    coverUrl: '/assets/images/course_cover_drone_basics.jpg',
    blocks: [
      { id: 't1', type: 'theory', title: 'Теория полёта', content: 'Дрон летает за счёт подъёмной силы...' },
      { id: 'a1', type: 'assembly-practice', title: 'Практика сборки' },
      { id: 'pt1', type: 'programming-theory', title: 'Теория программирования', content: 'Изучим основы программирования дрона...' },
      { id: 'pp1', type: 'programming-practice', title: 'Практика программирования' },
    ],
    progress: 0,
  },
  // ВТОРОЙ КУРС УДАЛЕН
  // {
  //   id: '2',
  //   title: 'Продвинутая электроника',
  //   description: 'ESC, контроллеры, питание',
  //   coverUrl: 'https://via.placeholder.com/320x160/8edd58/white?text=Электроника',
  //   blocks: [
  //     { id: 't2', type: 'theory', title: 'Электроника дрона', content: 'Разберём компоненты...' },
  //   ],
  //   progress: 0,
  // },
];
// --- ---

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  // --- ПОЛУЧАЕМ ПОЛЬЗОВАТЕЛЯ ИЗ AuthContext ---
  // Временно используем localStorage, как в предыдущем коде
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  // const isAdmin = user?.role === 'admin';
  const isAdmin = true; // Временно для всех, как обсуждали

  useEffect(() => {
    const loadCourses = () => {
      try {
        // --- ЗАГРУЖАЕМ КУРСЫ ИЗ localStorage ---
        const savedCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        
        // --- ЕСЛИ КУРСОВ НЕТ, СОЗДАЁМ ИХ ИЗ DEFAULT_COURSES ---
        if (savedCourses.length === 0) {
          localStorage.setItem('courses', JSON.stringify(DEFAULT_COURSES));
          setCourses(DEFAULT_COURSES);
        } else {
          // Иначе используем курсы из localStorage
          // УБЕДИМСЯ, ЧТО ВТОРОЙ КУРС УДАЛЕН
          const filteredCourses = savedCourses.filter(course => course.id !== '2');
          setCourses(filteredCourses);
          // Если удалили, сохраним обновлённый список
          if (filteredCourses.length !== savedCourses.length) {
            localStorage.setItem('courses', JSON.stringify(filteredCourses));
          }
        }
        // --- ---
      } catch (err) {
        console.error('Ошибка при загрузке курсов:', err);
        // В случае ошибки используем DEFAULT_COURSES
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
    <div className='BackGround'>
    <div className="courses-page">
      <div className="container">
        <div className="courses-header">
          <h1 className="courses-title">Мои курсы</h1>
          {/* Кнопка "Создать курс" для администратора (временно для всех) */}
        </div>
{/*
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
*/}
        {filteredCourses.length === 0 ? (
          <p className="courses-empty">Курсов не найдено.</p>
        ) : (
          <div className="courses-grid">
            {filteredCourses.map(course => (
              <div key={course.id} className="course-card card">
                {course.coverUrl && (
                  <img
                    src={course.coverUrl}
                    alt={course.title}
                    className="course-cover-image"
                  />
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
                  <Link to={`/course/${course.id}`} className="btn btn-outline">
                    Открыть
                  </Link>
                </div>
              </div>
            ))}
            {isAdmin && (
              <Link to="/courses/create" className="card course-card course-card--create">
                <span className="course-card--create-text">Создать курс</span>
                <img
                  src={Add} /* Убедись, что путь правильный! */
                  alt="Создать курс"
                  className="course-card--create-icon"
                />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
