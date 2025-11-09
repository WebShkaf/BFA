// frontend/src/pages/Lesson.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Course, Module, Lesson as LessonType } from '../types'; // Используем Module, Lesson как LessonType
//import './styles/Lesson.css'; // Импортируем стили

// ИМПОРТИРУЕМ КОМПОНЕНТЫ ДЛЯ РАЗНЫХ ТИПОВ УРОКОВ
import TheoryBlock from '../components/TheoryBlock';
import PracticeAssembly from '../components/PracticeAssembly';
// import ProgrammingTheoryBlock from '../components/ProgrammingTheoryBlock'; // Создадим позже
import PracticeProgramming from '../components/PracticeProgramming';

/**
 * Универсальная страница урока.
 * Отображает контент в зависимости от типа урока.
 */
const Lesson: React.FC = () => {
  const { user } = useAuth();
  const { courseId, moduleId, lessonId } = useParams<{ courseId: string; moduleId: string; lessonId: string }>();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [module, setModule] = useState<Module | null>(null); // Используем Module
  const [lesson, setLesson] = useState<LessonType | null>(null); // Используем LessonType
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const loadLessonData = () => {
      try {
        // ИМИТАЦИЯ ЗАГРУЗКИ ДАННЫХ
        // В реальном приложении здесь будет fetch к API
        // const response = await fetch(`/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, { headers: { Authorization: `Bearer ${token}` } });
        // const lessonData = await response.json();
        // setLesson(lessonData);

        // Пока что используем localStorage для имитации
        const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        const foundCourse = allCourses.find((c: Course) => c.id === courseId);
        if (!foundCourse) {
          setError('Курс не найден');
          setLoading(false);
          return;
        }

        const foundModule = foundCourse.modules.find((m: Module) => m.id === moduleId); // Используем Module
        if (!foundModule) {
          setError('Модуль не найден');
          setLoading(false);
          return;
        }

        const foundLesson = foundModule.lessons.find((l: LessonType) => l.id === lessonId); // Используем LessonType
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
      // Найдём индексы текущего урока, модуля и курса в глобальном списке
      const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
      const courseIndex = allCourses.findIndex((c: Course) => c.id === courseId);
      if (courseIndex === -1) {
        console.error(`Lesson.tsx: Курс с ID ${courseId} не найден в localStorage.`);
        return;
      }

      const moduleIndex = allCourses[courseIndex].modules.findIndex((m: Module) => m.id === moduleId); // Используем Module
      if (moduleIndex === -1) {
        console.error(`Lesson.tsx: Модуль с ID ${moduleId} не найден в курсе ${courseId}.`);
        return;
      }

      const lessonIndex = allCourses[courseIndex].modules[moduleIndex].lessons.findIndex((l: LessonType) => l.id === lessonId); // Используем LessonType
      if (lessonIndex === -1) {
        console.error(`Lesson.tsx: Урок с ID ${lessonId} не найден в модуле ${moduleId}.`);
        return;
      }

      // Проверим, не завершён ли уже урок
      if (allCourses[courseIndex].modules[moduleIndex].lessons[lessonIndex].completed) {
        console.log('Lesson.tsx: Урок уже отмечен как завершён.');
        return; // Просто выходим, если уже завершён
      }

      // Обновим статус завершения урока
      allCourses[courseIndex].modules[moduleIndex].lessons[lessonIndex].completed = true;

      // --- Обновление прогресса МОДУЛЯ ---
      const totalLessonsInModule = allCourses[courseIndex].modules[moduleIndex].lessons.length;
      const completedLessonsInModule = allCourses[courseIndex].modules[moduleIndex].lessons.filter((l: LessonType) => l.completed).length; // Используем LessonType
      const moduleProgress = Math.round((completedLessonsInModule / totalLessonsInModule) * 100);
      allCourses[courseIndex].modules[moduleIndex].progress = moduleProgress;

      // --- Обновление прогресса КУРСА ---
      let totalLessonsInCourse = 0;
      let completedLessonsInCourse = 0;
      allCourses[courseIndex].modules.forEach((mod: Module) => { // Используем Module
        totalLessonsInCourse += mod.lessons.length;
        completedLessonsInCourse += mod.lessons.filter((l: LessonType) => l.completed).length; // Используем LessonType
      });
      const courseProgress = Math.round((completedLessonsInCourse / totalLessonsInCourse) * 100);
      allCourses[courseIndex].progress = courseProgress;

      // Сохраняем обновлённые курсы обратно в localStorage
      localStorage.setItem('courses', JSON.stringify(allCourses));

      // Обновляем локальное состояние
      setCourse(allCourses[courseIndex]);
      setModule(allCourses[courseIndex].modules[moduleIndex]);
      setLesson(allCourses[courseIndex].modules[moduleIndex].lessons[lessonIndex]);

      console.log(`Lesson.tsx: Прогресс урока ${lessonId}, модуля ${moduleId}, курса ${courseId} обновлён.`);

      // Найдём индекс следующего урока в модуле
      const nextLessonIndex = lessonIndex + 1;
      if (nextLessonIndex < totalLessonsInModule) {
        const nextLesson = allCourses[courseIndex].modules[moduleIndex].lessons[nextLessonIndex]; // Используем LessonType
        navigate(`/course/${courseId}/module/${moduleId}/lesson/${nextLesson.id}`);
      } else {
        // Если это последний урок в модуле, переходим на страницу модуля
        navigate(`/course/${courseId}/module/${moduleId}`);
      }
    } catch (err) {
      console.error('Lesson.tsx: Ошибка при обновлении прогресса:', err);
      // Можно показать сообщение об ошибке пользователю
    }
  };
  // --- КОНЕЦ ЛОГИКИ ОБНОВЛЕНИЯ ПРОГРЕССА ---

  const renderLessonContent = () => {
    console.log('Lesson.tsx: renderLessonContent called for type:', lesson?.type);
    if (!lesson) return <div>Загрузка...</div>; // Добавим проверку

    switch (lesson.type) {
      case 'theory':
        return <TheoryBlock blockData={lesson} onComplete={handleCompleteLesson} />; // blockData имеет тип LessonType
      case 'assembly-practice':
        return <PracticeAssembly blockData={lesson} onComplete={handleCompleteLesson} />; // blockData имеет тип LessonType
      case 'programming-theory':
        // Предполагаем, что будет отдельный компонент или рендер в PracticeProgramming
        // return <ProgrammingTheoryBlock blockData={lesson} onComplete={handleCompleteLesson} />;
        // Пока используем заглушку
        return (
          <div>
            <h2>{lesson.title}</h2>
            <p>{lesson.content}</p>
            <button onClick={handleCompleteLesson}>Завершить урок</button>
          </div>
        );
      case 'programming-practice':
        return <PracticeProgramming blockData={lesson} onComplete={handleCompleteLesson} />; // blockData имеет тип LessonType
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