// frontend/src/pages/TheoryBlock.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Course, Lesson } from '../types/index.tsx';
import { MODULE1_TEST } from '../data/module1Test';
import ModuleTestRenderer from './ModuleTestRenderer'; // ← новый компонент

export default function TheoryBlock() {
  const { id: courseId, blockId } = useParams<{ id: string; blockId: string }>();
  const navigate = useNavigate();

  // 🔥 Если это тест — показываем его сразу
  if (blockId === 't1_test') {
    return <ModuleTestRenderer test={MODULE1_TEST} courseId={courseId!} />;
  }

  // Иначе — обычная логика теории
  const [course, setCourse] = useState<Course | null>(null);
  const [block, setBlock] = useState<Lesson | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const courses = JSON.parse(localStorage.getItem('courses') || '[]');
    const foundCourse = courses.find((c: Course) => c.id === courseId);
    if (foundCourse) {
      setCourse(foundCourse);
      let foundLesson: Lesson | undefined;
      for (const module of foundCourse.modules) {
        const lesson = module.lessons.find((l: Lesson) => l.id === blockId);
        if (lesson) {
          foundLesson = lesson;
          break;
        }
      }
      if (foundLesson) {
        setBlock(foundLesson);
        setCurrentStep(0);
        setIsAnimating(false);
      } else {
        setBlock(null);
      }
    }
  }, [courseId, blockId]);

  if (!course || !block) {
    return <div style={{ padding: '30px' }}>Курс или урок не найден</div>;
  }

  const paragraphs = Array.isArray(block.content)
    ? block.content
    : typeof block.content === 'string' && block.content
    ? [block.content]
    : [];

  const handleContinue = () => {
    if (currentStep < paragraphs.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(prev => prev + 1);
        setIsAnimating(false);
      }, 300);
    } else {
      // Найти следующий урок в модуле
      let nextLesson: Lesson | null = null;
      let currentModuleId = '';
      for (const module of course.modules) {
        const lessonIndex = module.lessons.findIndex(l => l.id === blockId);
        if (lessonIndex !== -1) {
          currentModuleId = module.id;
          if (lessonIndex + 1 < module.lessons.length) {
            nextLesson = module.lessons[lessonIndex + 1];
          }
          break;
        }
      }

      if (nextLesson) {
        // Помечаем текущий урок как завершённый
        const updatedModules = course.modules.map(mod => {
          if (mod.id === currentModuleId) {
            return {
              ...mod,
              lessons: mod.lessons.map(l =>
                l.id === blockId ? { ...l, completed: true } : l
              ),
            };
          }
          return mod;
        });

        const updatedCourse = { ...course, modules: updatedModules };
        const allCourses = JSON.parse(localStorage.getItem('courses') || '[]');
        const updatedAll = allCourses.map((c: Course) => c.id === courseId ? updatedCourse : c);
        localStorage.setItem('courses', JSON.stringify(updatedAll));

        navigate(`/course/${courseId}/theory/${nextLesson.id}`);
      } else {
        navigate(`/course/${courseId}`);
      }
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
        <h1 style={{ color: 'var(--primary)', fontSize: '1.5rem', margin: '0' }}>{block.title}</h1>
        <div style={{ height: '6px', background: '#e0e0e0', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${Math.round((currentStep / paragraphs.length) * 100)}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #6a5acd, #9c8aff)',
            }}
          ></div>
        </div>
      </div>

      {paragraphs.length > 0 && (
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
          <div
            key={currentStep}
            style={{
              opacity: isAnimating ? 0 : 1,
              transform: isAnimating ? 'translateY(-10px)' : 'translateY(0)',
              transition: 'all 0.3s ease',
            }}
          >
            {paragraphs[currentStep]}
          </div>
          {paragraphs.length > 1 && (
            <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#888', marginTop: '8px' }}>
              {currentStep + 1} из {paragraphs.length}
            </div>
          )}
        </div>
      )}

      {block.mediaUrl && (
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
          <video
            width="100%"
            controls
            style={{ borderRadius: '8px', border: '1px solid var(--border)' }}
          >
            <source src={block.mediaUrl} type="video/mp4" />
            Ваш браузер не поддерживает видео.
          </video>
        </div>
      )}

      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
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
            flexGrow: 1,
            minWidth: '150px',
          }}
        >
          {currentStep === paragraphs.length - 1 ? 'Далее' : 'Продолжить'}
        </button>

        <Link
          to={`/course/${courseId}`}
          style={{
            padding: '12px 24px',
            background: '#f5f5f5',
            color: 'var(--text)',
            textDecoration: 'none',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexGrow: 1,
            minWidth: '150px',
          }}
        >
          Назад к курсу
        </Link>
      </div>
    </div>
  );
}