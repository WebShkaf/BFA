// src/pages/CourseComplete.tsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { type Course } from '../types';

export default function CourseComplete() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    const courses = JSON.parse(localStorage.getItem('courses') || '[]');
    const found = courses.find((c: Course) => c.id === id);
    setCourse(found);
  }, [id]);

  const handleJoin = () => {
    setRegistered(true);
  };

  if (!course) return <div>Курс не найден</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
      <h1 style={{ color: 'var(--primary)', fontSize: '2.5rem', marginBottom: '20px' }}>🎉 Поздравляем!</h1>
      <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '30px' }}>
        Вы успешно завершили курс «{course.title}»
      </p>

      <div style={{ background: 'white', borderRadius: '16px', padding: '25px', marginBottom: '30px', boxShadow: '0 6px 20px var(--shadow)' }}>
        <h2 style={{ color: 'var(--primary)', marginBottom: '20px' }}>📊 Статистика прохождения</h2>
        <div style={{ textAlign: 'left', maxWidth: '500px', margin: '0 auto' }}>
          <p><strong>Время прохождения:</strong> 2 ч 15 мин</p>
          <p><strong>Количество попыток:</strong> 2</p>
          <p><strong>Оценка эффективности:</strong> 92/100</p>
          <div style={{ height: '10px', background: '#eee', borderRadius: '5px', marginTop: '10px' }}>
            <div style={{ width: '92%', height: '100%', background: 'var(--success)', borderRadius: '5px' }}></div>
          </div>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '16px', padding: '25px', marginBottom: '30px', boxShadow: '0 6px 20px var(--shadow)' }}>
        <h2 style={{ color: 'var(--primary)', marginBottom: '20px' }}>🏆 Приглашение на турнир</h2>
        <div style={{ textAlign: 'left', maxWidth: '500px', margin: '0 auto' }}>
          <p><strong>Локальный турнир по дронам</strong></p>
          <p>📍 Технопарк «Сколково», зал 3</p>
          <p>🕒 15 июня 2025, 14:00</p>
          <p>👥 Свободных мест: 7</p>
          <button
            onClick={handleJoin}
            disabled={registered}
            style={{
              marginTop: '15px',
              padding: '12px 30px',
              background: registered ? '#eee' : 'var(--primary)',
              color: registered ? '#999' : '#fff',
              border: 'none',
              borderRadius: '30px',
              cursor: registered ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            {registered ? 'Вы зарегистрированы' : 'Принять участие'}
          </button>
        </div>
      </div>

      <div>
        <Link
          to="/courses"
          style={{
            padding: '12px 30px',
            background: 'transparent',
            color: 'var(--text-secondary)',
            border: `1px solid var(--border)`,
            borderRadius: '30px',
            textDecoration: 'none',
            marginRight: '15px',
          }}
        >
          Вернуться к курсам
        </Link>
        <Link
          to={`/course/${id}/practice/blocks`}
          style={{
            padding: '12px 30px',
            background: 'transparent',
            color: 'var(--primary)',
            border: `1px solid var(--primary)`,
            borderRadius: '30px',
            textDecoration: 'none',
          }}
        >
          Пересмотреть курс
        </Link>
      </div>
    </div>
  );
}