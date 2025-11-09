import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Course } from '../types';

const DEFAULT_COURSES: Course[] = [{
      id: '1',
    title: 'Основы дронов',
    description: 'Сборка, разборка и составляющие',
    coverUrl: 'https://via.placeholder.com/320x160/5c3ec0/white?text=Основы+дронов',
    blocks: [
      { id: 't1', type: 'theory', title: 'Теория полёта', content: 'Дрон летает за счёт...' },
      { id: 'a1', type: 'assembly', title: 'Сборка рамы, составляющие' },
      { id: 'b1', type: 'blocks', title: 'Леталка' },
    ],
    progress: 0,
  },
  {
    id: '2',
    title: 'Программирование ',
    description: 'ESC, контроллеры, питание',
    coverUrl: 'https://via.placeholder.com/320x160/8edd58/white?text=Электроника',
    blocks: [
      { id: 't2', type: 'theory', title: 'Электроника дрона', content: 'Разберём компоненты...' },
    ],
    progress: 0,
  },
];


export default function CourseList() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  // const user = JSON.parse(localStorage.getItem('user') || 'null');
  // const isAdmin = user?.email === 'admin@example.com'; // Если убираешь удаление

  useEffect(() => {
    const saved = localStorage.getItem('courses');
    if (saved) {
      setCourses(JSON.parse(saved));
    } else {
      localStorage.setItem('courses', JSON.stringify(DEFAULT_COURSES));
      setCourses(DEFAULT_COURSES);
    }
  }, []);

  // const handleDelete = (id: string) => { ... } // Убираем функцию удаления

  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'all' || c.id === filter)
  );

  return (
    <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: 'var(--primary)' }}>Мои курсы</h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <select value={filter} onChange={e => setFilter(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: `1px solid var(--border)`, background: 'var(--surface)', color: 'var(--text)' }}>
            <option value="all">Все</option>
            <option value="1">Основы</option>
            <option value="2">Продвинутый</option>
          </select>
          <input
            placeholder="Поиск курсов..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: `1px solid var(--border)`, background: 'var(--surface)', color: 'var(--text)', width: '200px' }}
          />
          {/* Убираем кнопку "Создать курс" или админ-панель */}
          {/* {isAdmin && (
            <Link to="/courses/create" style={{ padding: '10px 20px', background: 'var(--primary)', color: 'white', textDecoration: 'none', borderRadius: '6px' }}>
              Создать курс
            </Link>
          )} */}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
        {filtered.map(course => (
          <div key={course.id} style={{
            background: 'var(--gradient-card)', /* Лёгкий градиент для фона карточки */
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 6px 16px var(--shadow, rgba(0, 0, 0, 0.1))', /* Тень */
            position: 'relative',
            borderLeft: `6px solid ${course.id === '1' ? 'var(--primary)' : 'var(--success)'}`, // Акцентная линия
            transition: 'transform 0.2s ease, box-shadow 0.2s ease', // Анимация при наведении
            backgroundClip: 'padding-box', /* Убедимся, что градиент не выходит за границы border */
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 12px 24px var(--shadow, rgba(0, 0, 0, 0.15))';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 6px 16px var(--shadow, rgba(0, 0, 0, 0.1))';
          }}
          >
            <img src={course.coverUrl} alt={course.title} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
            <div style={{ padding: '20px' }}>
              <h3 style={{ color: 'var(--primary)' }}>{course.title}</h3> {/* Цвет заголовка */}
              <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>{course.description}</p>
              <div style={{ fontSize: '0.9rem', color: 'var(--success)', marginBottom: '8px' }}>Прогресс: {course.progress}%</div>
              <div style={{ height: '6px', background: '#eee', borderRadius: '3px', marginBottom: '20px', overflow: 'hidden' }}> {/* Стилизация прогресс-бара */}
                <div style={{
                  width: `${course.progress}%`,
                  height: '100%',
                  background: 'var(--gradient-success)', // Градиентный прогресс
                  borderRadius: '3px',
                  transition: 'width 0.3s ease', // Плавное изменение
                }}></div>
              </div>
              <Link to={`/course/${course.id}`} style={{
                display: 'inline-block',
                padding: '10px 20px',
                background: 'var(--gradient-primary)', // Градиентная кнопка
                color: 'white',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                border: 'none',
                cursor: 'pointer',
              }}>
                Открыть
              </Link>
              {/* Убираем кнопку удаления */}
              {/* {isAdmin && (
                <button
                  onClick={() => handleDelete(course.id)}
                  style={{
                    padding: '8px 12px',
                    background: '#ff4d4d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    width: '100%',
                    marginTop: '10px',
                  }}
                >
                  Удалить курс
                </button>
              )} */}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}