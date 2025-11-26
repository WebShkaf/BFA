// src/pages/CoursePage.tsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Course } from '../types';
import AnimatedButton from '../components/AnimatedButton';

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    const courses = JSON.parse(localStorage.getItem('courses') || '[]');
    const found = courses.find((c: Course) => c.id === id);
    setCourse(found);
  }, [id]);

  if (!course) return <div>Курс не найден</div>;

  const statusStyles: Record<string, React.CSSProperties> = {
    completed: { color: 'var(--success)', fontWeight: 'bold' },
    available: { color: 'var(--primary)', fontWeight: 'bold' },
    inProgress: { color: '#ffcc00', fontWeight: 'bold' },
    locked: { color: '#ccc' },
  };

  const statusText: Record<string, string> = {
    completed: 'Завершено',
    available: 'Доступно',
    inProgress: 'В процессе',
    locked: 'Недоступно',
  };

  // Простая логика статусов (в реальности — из прогресса)
  const getBlockStatus = (index: number): keyof typeof statusText => {
    if (index === 0) return 'available';
    if (index > 0 && course.progress > 0) return 'available';
    return 'locked';
  };

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
  <div style={{ backgroundColor: 'yellow', padding: '10px', marginBottom: '20px', fontWeight: 'bold' }}>
    🔥 НОВАЯ ВЕРСИЯ: Практика сборки (2025)
  </div>
  </div>
      <div style={{ background: 'white', borderRadius: '16px', padding: '25px', marginBottom: '30px', boxShadow: '0 6px 16px var(--shadow)' }}>
        <div style={{ height: '200px', background: `linear-gradient(135deg, var(--primary), #7a5fd0)`, borderRadius: '12px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
          {course.title}
        </div>
        <h1>{course.title}</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>{course.description}</p>
      </div>

      <h2 style={{ color: 'var(--primary)', marginBottom: '20px' }}>Модули курса</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {course.blocks.map((block, index) => (
          <div
            key={block.id}
            style={{
              padding: '16px',
              background: 'white',
              borderRadius: '10px',
              border: `1px solid var(--border)`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{block.title}</span>
            <span style={statusStyles[getBlockStatus(index)]}>
              {statusText[getBlockStatus(index)]}
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '30px', display: 'flex', gap: '15px'}}>
        {course.blocks.length > 0 && (
          <Link
            to={`/course/${id}/${course.blocks[0].type === 'theory' ? `theory/${course.blocks[0].id}` : 'practice/assembly'}`}
            style={{ display: 'inline-block', marginRight: '15px' }}
          >
          <AnimatedButton>Начать курс</AnimatedButton>
          </Link>
        )}
        <Link
          to="/courses"
          style={{
            padding: '12px 24px',
            background: 'transparent',
            color: 'var(--text-secondary)',
            border: `1px solid var(--border)`,
            textDecoration: 'none',
            borderRadius: '8px',
          }}
        >
          Назад к курсам
        </Link>
      </div>
    </div>
  );
}