import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Course } from '../types';

export default function TheoryBlock() {
  const { id, blockId } = useParams<{ id: string; blockId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [block, setBlock] = useState<any>(null); // any, так как структура может быть разной
  //const [isContentViewed, setIsContentViewed] = useState(false); // Для отслеживания, можно ли перейти далее

  useEffect(() => {
    const courses = JSON.parse(localStorage.getItem('courses') || '[]');
    const foundCourse = courses.find((c: Course) => c.id === id);
    if (foundCourse) {
      setCourse(foundCourse);
      const foundBlock = foundCourse.blocks.find((b: any) => b.id === blockId);
      setBlock(foundBlock);
    }
  }, [id, blockId]);

  // Эта логика теперь срабатывает при нажатии кнопки, а не по таймеру
  const handleSkipOrProceed = () => {
    if (course && block) {
      // Найдём индекс текущего блока
      const currentBlockIndex = course.blocks.findIndex((b: any) => b.id === blockId);
      if (currentBlockIndex !== -1) {
        // Найдём индекс следующего блока
        const nextBlockIndex = currentBlockIndex + 1;

        // Обновим прогресс курса (простая логика - увеличиваем на 1/total_blocks * 100)
        // В реальности прогресс может отслеживаться по блокам, а не по курсу в целом
        const totalBlocks = course.blocks.length;
        const newProgress = Math.min(100, Math.round((nextBlockIndex / totalBlocks) * 100));

        // Создадим обновлённый объект курса
        const updatedCourse = {
          ...course,
          progress: newProgress,
        };

        // Обновим список курсов в localStorage
        const allCourses = JSON.parse(localStorage.getItem('courses') || '[]');
        const updatedCourses = allCourses.map((c: Course) =>
          c.id === id ? updatedCourse : c
        );
        localStorage.setItem('courses', JSON.stringify(updatedCourses));

        // Если есть следующий блок, переходим к нему
        if (nextBlockIndex < course.blocks.length) {
          const nextBlock = course.blocks[nextBlockIndex];
          if (nextBlock.type === 'theory') {
            navigate(`/course/${id}/theory/${nextBlock.id}`);
          }
          
          //else if (nextBlock.type === 'assembly-practice') {
            //navigate(`/course/${id}/practice/assembly`);
          //} 

          //else if (nextBlock.type === 'programming-practice') {
            //navigate(`/course/${id}/practice/blocks`);
          //}
          // Добавьте другие типы блоков при необходимости
        } else {
          // Если это был последний блок, переходим на страницу завершения курса
          navigate(`/course/${id}/complete`);
        }
      }
    }
  };

  // Проверим, есть ли курс и блок, чтобы не рендерить пустоту
  if (!course || !block) {
    return <div>Курс или блок не найден</div>;
  }

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Прогресс-бар курса */}
      <div style={{ height: '8px', background: '#eee', borderRadius: '4px', marginBottom: '30px' }}>
        <div style={{ width: `${course.progress}%`, height: '100%', background: 'var(--success)', borderRadius: '4px' }}></div>
      </div>

      <h1 style={{ color: 'var(--primary)' }}>{block.title}</h1>

      <div style={{ marginBottom: '30px', lineHeight: 1.6, color: 'var(--text)' }}>
        <p>{block.content || 'Содержание блока...'}</p>
        {block.mediaUrl && (
          <video width="100%" controls style={{ marginTop: '20px', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <source src={block.mediaUrl} type="video/mp4" />
          </video>
        )}
      </div>

      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
        {/* Кнопка "Далее" или "Пропустить" - теперь всегда активна */}
        <button
          onClick={handleSkipOrProceed}
          style={{
            padding: '12px 24px',
            background: 'var(--primary)', // Цвет кнопки не зависит от isContentViewed
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer', // Курсор как у кнопки
            fontWeight: 'bold',
          }}
        >
          Далее
        </button>
        {/* Кнопка "Назад к курсу" */}
        <Link
          to={`/course/${id}`}
          style={{
            padding: '12px 24px',
            background: '#f5f5f5',
            color: 'var(--text)',
            textDecoration: 'none',
            borderRadius: '8px',
          }}
        >
          Назад к курсу
        </Link>
      </div>
    </div>
  );
}