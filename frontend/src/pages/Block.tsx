// frontend/src/pages/Block.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Course, Module, Lesson } from '../types/index.ts';
// --- ИМПОРТИРУЕМ КОМПОНЕНТЫ ДЛЯ РАЗНЫХ ТИПОВ УРОКОВ ---
import TheoryBlock from '../components/TheoryBlock';
import PracticeAssembly from '../components/PracticeAssembly';
import PracticeProgramming from '../components/PracticeProgramming';
// import ProgrammingTheoryBlock from '../components/ProgrammingTheoryBlock'; // Если будет отдельный
import './Block.css';

const Block: React.FC = () => {
  const { user } = useAuth();
  const { courseId, blockId } = useParams<{ courseId: string; blockId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [module, setModule] = useState<Module | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const loadBlockData = () => {
      try {
        if (!courseId || !blockId) {
          setError('ID курса или модуля не указаны.');
          setLoading(false);
          return;
        }

        const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        const foundCourse = allCourses.find((c: Course) => c.id === courseId);

        if (!foundCourse) {
          setError('Курс не найден.');
          setLoading(false);
          return;
        }

        setCourse(foundCourse);

        const foundModule = foundCourse.modules.find((m: Module) => m.id === blockId);
        if (!foundModule) {
          setError('Модуль не найден.');
          setLoading(false);
          return;
        }

        setModule(foundModule);

        // Для демонстрации, открываем первый урок модуля
        if (foundModule.lessons.length > 0) {
          setLesson(foundModule.lessons[0]);
        } else {
          setError('Уроки в модуле не найдены.');
        }
      } catch (err) {
        console.error('Ошибка загрузки модуля:', err);
        setError('Произошла ошибка при загрузке модуля.');
      } finally {
        setLoading(false);
      }
    };

    loadBlockData();
  }, [courseId, blockId, user, navigate]);

  if (!user) {
    return null;
  }

  if (loading) {
    return <div className="block-page">Загрузка модуля...</div>;
  }

  if (error) {
    return <div className="block-page error">{error}</div>;
  }

  if (!course || !module || !lesson) {
    return <div className="block-page">Курс, модуль или урок не найден.</div>;
  }

  const handleCompleteLesson = () => {
    // Логика завершения урока и перехода к следующему
    console.log('Урок завершён:', lesson?.id);
    // Пока просто переходим на страницу курса
    navigate(`/course/${courseId}`);
  };

  // --- РЕНДЕРИНГ КОНТЕНТА УРОКА В ЗАВИСИМОСТИ ОТ ТИПА ---
  const renderLessonContent = () => {
    switch (lesson?.type) {
      case 'theory':
        return <TheoryBlock blockData={lesson} onComplete={handleCompleteLesson} />;
      case 'assembly-practice':
        return <PracticeAssembly blockData={lesson} onComplete={handleCompleteLesson} />;
      case 'programming-theory':
        // Предполагаем, что будет отдельный компонент или рендер в PracticeProgramming
        return (
          <div className="block-content">
            <h2>{lesson.title}</h2>
            <p>{lesson.content || 'Содержание теории программирования...'}</p>
            {lesson.mediaUrl && (
              <video width="100%" controls style={{ marginTop: '20px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <source src={lesson.mediaUrl} type="video/mp4" />
                Ваш браузер не поддерживает видео.
              </video>
            )}
             <button onClick={handleCompleteLesson} className="btn btn-primary" style={{ marginTop: '20px' }}>
              Продолжить
            </button>
          </div>
        );
      case 'programming-practice':
        return <PracticeProgramming blockData={lesson} onComplete={handleCompleteLesson} />;
      default:
        return (
          <div className="block-content">
            <h2>{lesson?.title}</h2>
            <p>Тип урока "{lesson?.type}" не поддерживается.</p>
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

        {/* Прогресс-бар модуля */}
        <div className="block-module-progress-overview card">
          <h3>Прогресс по модулю: {module.title}</h3>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${module.progress}%` }}
            ></div>
          </div>
          <span className="progress-text">{module.progress}%</span>
        </div>

        {/* Основной контент блока */}
        <div className="block-content-wrapper card">
          {renderLessonContent()}
        </div>

        {/* Навигация (если нужно дополнительно) */}
        <div className="block-navigation" style={{ marginTop: '30px', display: 'flex', gap: '15px' }}>
          <Link to={`/course/${courseId}`} className="btn btn-outline">
            Назад к курсу
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Block;
