// frontend/src/pages/Block.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Course, CourseBlock } from '../types';
// --- ИМПОРТИРУЕМ КОМПОНЕНТЫ ДЛЯ РАЗНЫХ ТИПОВ БЛОКОВ ---
import TheoryBlock from '../components/TheoryBlock.tsx';
import PracticeAssembly from '../components/PracticeAssembly';
import PracticeProgramming from '../components/PracticeProgramming';
// import ProgrammingTheoryBlock from '../components/ProgrammingTheoryBlock'; // Если будет отдельный
import '../styles/Block.css'; // Импортируем стили

const Block: React.FC = () => {
  const { courseId, blockId } = useParams<{ courseId: string; blockId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [block, setBlock] = useState<CourseBlock | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadBlockData = () => {
      try {
        if (!courseId || !blockId) {
          setError('ID курса или блока не указаны.');
          setLoading(false);
          return;
        }

        const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        const foundCourse = allCourses.find(c => c.id === courseId);

        if (!foundCourse) {
          setError('Курс не найден.');
          setLoading(false);
          return;
        }

        setCourse(foundCourse);

        const foundBlock = foundCourse.blocks.find(b => b.id === blockId);
        if (!foundBlock) {
          setError('Блок не найден.');
          setLoading(false);
          return;
        }

        setBlock(foundBlock);
      } catch (err) {
        console.error('Ошибка загрузки блока:', err);
        setError('Произошла ошибка при загрузке блока.');
      } finally {
        setLoading(false);
      }
    };

    loadBlockData();
  }, [courseId, blockId]);

  // --- ФУНКЦИЯ ДЛЯ ВЫЗОВА ПРИ ЗАВЕРШЕНИИ ЛЮБОГО БЛОКА ---
  const handleCompleteBlock = () => {
    if (!course || !block) return;

    try {
      // --- ЛОГИКА ОБНОВЛЕНИЯ ПРОГРЕССА ---
      const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
      const courseIndex = allCourses.findIndex(c => c.id === courseId);

      if (courseIndex !== -1) {
        // Упрощённое обновление прогресса курса
        const totalBlocks = course.blocks.length;
        const currentBlockIndex = course.blocks.findIndex(b => b.id === blockId);
        if (currentBlockIndex !== -1) {
          // Прогресс = (номер_блока + 1) / общее_количество_блоков * 100
          const newProgress = Math.min(100, Math.round(((currentBlockIndex + 1) / totalBlocks) * 100));
          allCourses[courseIndex].progress = newProgress;

          // Обновляем блок в курсе (если нужно хранить прогресс по блокам, добавим логику)
          // Пока просто обновляем общий прогресс курса

          localStorage.setItem('courses', JSON.stringify(allCourses));
          setCourse(allCourses[courseIndex]); // Обновляем локальное состояние курса
        }
      }
    } catch (err) {
      console.error('Ошибка при обновлении прогресса:', err);
    }
    // --- ---

    // Переход к следующему блоку или на страницу курса
    const currentBlockIndex = course.blocks.findIndex(b => b.id === blockId);
    if (currentBlockIndex !== -1 && currentBlockIndex < course.blocks.length - 1) {
      const nextBlock = course.blocks[currentBlockIndex + 1];
      navigate(`/course/${courseId}/block/${nextBlock.id}`);
    } else {
      // Если это последний блок, переходим на страницу курса или завершения
      navigate(`/course/${courseId}`);
    }
  };
  // --- ---

  if (loading) {
    return <div className="block-page">Загрузка блока...</div>;
  }

  if (error) {
    return <div className="block-page error">{error}</div>;
  }

  if (!course || !block) {
    return <div className="block-page">Курс или блок не найден.</div>;
  }

  // --- РЕНДЕРИНГ В ЗАВИСИМОСТИ ОТ ТИПА БЛОКА ---
  const renderBlockContent = () => {
    switch (block.type) {
     case 'theory':
        return <TheoryBlock blockData={block} onComplete={handleCompleteBlock} />;
      case 'assembly-practice':
        return <PracticeAssembly blockData={block} onComplete={handleCompleteBlock} />;
      case 'programming-theory':
        // Предполагаем, что будет отдельный компонент или рендер в PracticeProgramming
        return (
          <div className="block-content">
            <h2>{block.title}</h2>
            <p>{block.content || 'Содержание теории программирования...'}</p>
            {block.mediaUrl && (
              <video width="100%" controls style={{ marginTop: '20px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <source src={block.mediaUrl} type="video/mp4" />
                Ваш браузер не поддерживает видео.
              </video>
            )}
             <button onClick={handleCompleteBlock} className="btn btn-primary" style={{ marginTop: '20px' }}>
              Продолжить
            </button>
          </div>
        );
      case 'programming-practice':
        return <PracticeProgramming blockData={block} onComplete={handleCompleteBlock} />;
      default:
        return (
          <div className="block-content">
            <h2>{block.title}</h2>
            <p>Тип блока "{block.type}" не поддерживается.</p>
             <Link to={`/course/${courseId}`} className="btn btn-outline" style={{ marginTop: '20px' }}>
              Назад к курсу
            </Link>
          </div>
        );
    }
  };
  // --- ---

  return (
    <div className="block-page">
      <div className="container">
        {/* Прогресс-бар курса (повторение для удобства) */}
        <div className="block-progress-overview card">
          <h2>Прогресс по курсу: {course.title}</h2>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${course.progress}%` }}
            ></div>
          </div>
          <span className="progress-text">{course.progress}%</span>
        </div>

        {/* Основной контент блока */}
        <div className="block-content-wrapper card">
          {renderBlockContent()}
        </div>

        {/* Навигация (если нужно дополнительно) */}
        <div className="block-navigation" style={{ marginTop: '20px', display: 'flex', gap: '15px' }}>
          <Link to={`/course/${courseId}`} className="btn btn-outline">
            Назад к курсу
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Block;
