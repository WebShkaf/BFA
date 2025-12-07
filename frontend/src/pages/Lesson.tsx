// frontend/src/pages/Lesson.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Course, Module, Lesson as LessonType } from '../types/index.ts';
import UnitySimulator from '../components/UnitySimulator';

// ИМПОРТИРУЕМ КОМПОНЕНТЫ ДЛЯ РАЗНЫХ ТИПОВ УРОКОВ
import TheoryBlock from '../components/TheoryBlock';
import PracticeAssembly from '../components/PracticeAssembly';
import PracticeProgramming from '../components/PracticeProgramming';
import ModuleTestBlock from '../components/ModuleTestBlock';

/**
 * Универсальная страница урока.
 * Отображает контент в зависимости от типа урока.
 */
const Lesson: React.FC = () => {
  const { user } = useAuth();
  const { courseId, moduleId, lessonId } = useParams<{ courseId: string; moduleId: string; lessonId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [module, setModule] = useState<Module | null>(null);
  const [lesson, setLesson] = useState<LessonType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const loadLessonData = () => {
      try {
        const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        const foundCourse = allCourses.find((c: Course) => c.id === courseId);
        if (!foundCourse) {
          setError('Курс не найден');
          setLoading(false);
          return;
        }

        const foundModule = foundCourse.modules.find((m: Module) => m.id === moduleId);
        if (!foundModule) {
          setError('Модуль не найден');
          setLoading(false);
          return;
        }

        const foundLesson = foundModule.lessons.find((l: LessonType) => l.id === lessonId);
        if (!foundLesson) {
          setError('Урок не найден');
          setLoading(false);
          return;
        }

        setCourse(foundCourse);
        setModule(foundModule);
        setLesson(foundLesson);
        setLoading(false);
      } catch (err) {
        console.error('Lesson.tsx: Ошибка при загрузке данных урока:', err);
        setError('Ошибка при загрузке данных урока');
        setLoading(false);
      }
    };

    loadLessonData();
  }, [user, courseId, moduleId, lessonId, navigate]);

  // --- ЛОГИКА ОБНОВЛЕНИЯ ПРОГРЕССА ---
  const handleCompleteLesson = async () => {
    if (!user || !course || !module || !lesson) {
      console.error('Lesson.tsx: Недостаточно данных для обновления прогресса.');
      return;
    }

    try {
      const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
      const courseIndex = allCourses.findIndex((c: Course) => c.id === courseId);
      if (courseIndex === -1) {
        console.error(`Lesson.tsx: Курс с ID ${courseId} не найден в localStorage.`);
        return;
      }

      const moduleIndex = allCourses[courseIndex].modules.findIndex((m: Module) => m.id === moduleId);
      if (moduleIndex === -1) {
        console.error(`Lesson.tsx: Модуль с ID ${moduleId} не найден в курсе ${courseId}.`);
        return;
      }

      const lessonIndex = allCourses[courseIndex].modules[moduleIndex].lessons.findIndex((l: LessonType) => l.id === lessonId);
      if (lessonIndex === -1) {
        console.error(`Lesson.tsx: Урок с ID ${lessonId} не найден в модуле ${moduleId}.`);
        return;
      }

      if (allCourses[courseIndex].modules[moduleIndex].lessons[lessonIndex].completed) {
        console.log('Lesson.tsx: Урок уже отмечен как завершён.');
        return;
      }

      allCourses[courseIndex].modules[moduleIndex].lessons[lessonIndex].completed = true;

      const totalLessonsInModule = allCourses[courseIndex].modules[moduleIndex].lessons.length;
      const completedLessonsInModule = allCourses[courseIndex].modules[moduleIndex].lessons.filter((l: LessonType) => l.completed).length;
      const moduleProgress = Math.round((completedLessonsInModule / totalLessonsInModule) * 100);
      allCourses[courseIndex].modules[moduleIndex].progress = moduleProgress;

      let totalLessonsInCourse = 0;
      let completedLessonsInCourse = 0;
      allCourses[courseIndex].modules.forEach((mod: Module) => {
        totalLessonsInCourse += mod.lessons.length;
        completedLessonsInCourse += mod.lessons.filter((l: LessonType) => l.completed).length;
      });
      const courseProgress = Math.round((completedLessonsInCourse / totalLessonsInCourse) * 100);
      allCourses[courseIndex].progress = courseProgress;

      localStorage.setItem('courses', JSON.stringify(allCourses));

      setCourse(allCourses[courseIndex]);
      setModule(allCourses[courseIndex].modules[moduleIndex]);
      setLesson(allCourses[courseIndex].modules[moduleIndex].lessons[lessonIndex]);

      console.log(`Lesson.tsx: Прогресс урока ${lessonId}, модуля ${moduleId}, курса ${courseId} обновлён.`);

      const nextLessonIndex = lessonIndex + 1;
      if (nextLessonIndex < totalLessonsInModule) {
        const nextLesson = allCourses[courseIndex].modules[moduleIndex].lessons[nextLessonIndex];
        navigate(`/course/${courseId}/module/${moduleId}/lesson/${nextLesson.id}`);
      } else {
        navigate(`/course/${courseId}/module/${moduleId}`);
      }
    } catch (err) {
      console.error('Lesson.tsx: Ошибка при обновлении прогресса:', err);
    }
  };
  // --- КОНЕЦ ЛОГИКИ ОБНОВЛЕНИЯ ПРОГРЕССА ---

  const renderLessonContent = () => {
    console.log('Lesson.tsx: renderLessonContent called for type:', lesson?.type);
    if (!lesson) return <div>Загрузка...</div>;

    switch (lesson?.type) {
      case 'theory':
        return <TheoryBlock blockData={lesson} onComplete={handleCompleteLesson} />;
      case 'assembly-practice':
        return <PracticeAssembly blockData={lesson} onComplete={handleCompleteLesson} />;
      case 'programming-theory':
        return (
          <div>
            <h2>{lesson.title}</h2>
            <p>{lesson.content}</p>
            <button onClick={handleCompleteLesson}>Завершить урок</button>
          </div>
        );
      case '3d-simulator':
        return (
          <UnitySimulator 
            onComplete={handleCompleteLesson}
            width="800px"
            height="600px"
          />
        );
      case 'programming-practice':
        return <PracticeProgramming blockData={lesson} onComplete={handleCompleteLesson} />;
      case 'test':
        return <ModuleTestBlock lessonId={lesson.id} courseId={courseId!} onComplete={handleCompleteLesson} />;
      default:
        return <div>Тип урока не поддерживается: {lesson.type}</div>;
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Загрузка урока...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red' }}>Ошибка: {error}</div>;
  if (!lesson || !module || !course) return <div style={{ padding: '20px' }}>Урок не найден.</div>;

  return (
    <div className="lesson-page">
      <div className="container">
        <div className="lesson-header">
          <div className="lesson-navigation">
            <Link to={`/course/${courseId}/module/${moduleId}`} className="btn btn-outline">
              Назад к модулю
            </Link>
            <h1 className="lesson-title">{lesson.title}</h1>
          </div>
        </div>
        <div className="lesson-content">
          {renderLessonContent()}
        </div>
      </div>
    </div>
  );
};

export default Lesson;