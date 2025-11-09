import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Course } from '../types';
import '../styles/TheoryBlock.css'; // Подключим CSS для анимации

export default function TheoryBlock() {
  const { id, blockId } = useParams<{ id: string; blockId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [block, setBlock] = useState<any>(null); // any, так как структура может быть разной

  // Управление шагами текста
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const courses = JSON.parse(localStorage.getItem('courses') || '[]');
    const foundCourse = courses.find((c: Course) => c.id === id);
    if (foundCourse) {
      setCourse(foundCourse);
      const foundBlock = foundCourse.blocks.find((b: any) => b.id === blockId);
      setBlock(foundBlock);
      // Сброс шага при смене блока
      setCurrentStep(0);
      setIsAnimating(false);
    }
  }, [id, blockId]);

  // Преобразуем content в массив для пошагового показа
  const paragraphs = Array.isArray(block?.content)
    ? block.content
    : typeof block?.content === 'string' && block.content
    ? [block.content]
    : [];

  const handleContinue = () => {
    if (currentStep < paragraphs.length - 1) {
      // Показать следующий абзац с анимацией
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(prev => prev + 1);
        setIsAnimating(false);
      }, 300);
    } else {
      // Завершить блок и перейти дальше
      handleSkipOrProceed();
    }
  };

  const handleSkipOrProceed = () => {
    if (course && block) {
      const currentBlockIndex = course.blocks.findIndex((b: any) => b.id === blockId);
      if (currentBlockIndex !== -1) {
        const nextBlockIndex = currentBlockIndex + 1;
        const totalBlocks = course.blocks.length;
        const newProgress = Math.min(100, Math.round((nextBlockIndex / totalBlocks) * 100));

        const updatedCourse = {
          ...course,
          progress: newProgress,
        };

        const allCourses = JSON.parse(localStorage.getItem('courses') || '[]');
        const updatedCourses = allCourses.map((c: Course) =>
          c.id === id ? updatedCourse : c
        );
        localStorage.setItem('courses', JSON.stringify(updatedCourses));

        if (nextBlockIndex < course.blocks.length) {
          const nextBlock = course.blocks[nextBlockIndex];
          if (nextBlock.type === 'theory') {
            navigate(`/course/${id}/theory/${nextBlock.id}`);
          }
          // Раскомментируй, когда добавишь другие типы:
          // else if (nextBlock.type === 'assembly-practice') {
          //   navigate(`/course/${id}/practice/assembly`);
          // }
          // else if (nextBlock.type === 'programming-practice') {
          //   navigate(`/course/${id}/practice/blocks`);
          // }
        } else {
          navigate(`/course/${id}/complete`);
        }
      }
    }
  };

  if (!course || !block) {
    return <div style={{ padding: '30px' }}>Курс или блок не найден</div>;
  }

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Прогресс-бар курса */}
      <div style={{ height: '8px', background: '#eee', borderRadius: '4px', marginBottom: '30px' }}>
        <div
          style={{
            width: `${course.progress}%`,
            height: '100%',
            background: 'var(--success)',
            borderRadius: '4px',
          }}
        ></div>
      </div>

      <h1 style={{ color: 'var(--primary)' }}>{block.title}</h1>

      {/* Контейнер для пошагового текста */}
      {paragraphs.length > 0 && (
        <div className="theory-block-content">
          <div
            key={currentStep}
            className={`theory-paragraph ${isAnimating ? 'fade-out' : 'fade-in'}`}
          >
            {paragraphs[currentStep]}
          </div>

          {/* Индикатор прогресса по абзацам (опционально) */}
          {paragraphs.length > 1 && (
            <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#888', marginTop: '8px' }}>
              {currentStep + 1} из {paragraphs.length}
            </div>
          )}
        </div>
      )}

      {/* Медиа */}
      {block.mediaUrl && (
        <video
          width="100%"
          controls
          style={{ marginTop: '20px', borderRadius: '8px', border: '1px solid var(--border)' }}
        >
          <source src={block.mediaUrl} type="video/mp4" />
          Ваш браузер не поддерживает видео.
        </video>
      )}

      {/* Кнопки */}
      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '30px' }}>
        <button
          onClick={handleContinue}
          style={{
            padding: '12px 24px',
            background: 'var(--primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          {currentStep === paragraphs.length - 1 ? 'Далее' : 'Продолжить'}
        </button>

        <Link
          to={`/course/${id}`}
          style={{
            padding: '12px 24px',
            background: '#f5f5f5',
            color: 'var(--text)',
            textDecoration: 'none',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          Назад к курсу
        </Link>
      </div>
    </div>
  );
}