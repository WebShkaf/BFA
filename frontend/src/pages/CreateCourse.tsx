// frontend/src/pages/CreateCourse.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// --- ИМПОРТИРУЕМ ТИП Course ---
import { Course, Module, Lesson } from '../types/index.ts'; // Убедись, что типы определены
// --- ИМПОРТИРУЕМ СТИЛИ ---
//import './CreateCourse.css'; // Создадим отдельный файл стилей

export default function CreateCourse() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState(''); // URL обложки
  // --- НОВОЕ: СОСТОЯНИЕ ДЛЯ МОДУЛЕЙ ---
  const [modules, setModules] = useState<Omit<Module, 'id' | 'lessons' | 'progress'>[]>([
    { title: 'Новый модуль 1', description: 'Описание нового модуля 1' },
    // ... можно добавить больше модулей по умолчанию
  ]);
  // --- ---
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // --- СОЗДАЁМ НОВЫЙ КУРС ---
    const newCourse: Course = {
      id: Date.now().toString(), // Простой способ генерации ID
      title,
      description,
      coverUrl: coverUrl || 'https://via.placeholder.com/320x160/5c3ec0/white?text=Новый+курс', // Заглушка















      // --- НОВОЕ: ДОБАВЛЯЕМ МОДУЛИ ---
      //modules: modules.map((module, moduleIndex) => ({
      //...module,
      //id: `module_${Date.now()}_${moduleIndex}`, // Генерируем уникальный ID для модуля
      // --- НОВОЕ: ДОБАВЛЯЕМ УРОКИ ---
      //lessons: [
      //{ id: `lesson_${Date.now()}_${moduleIndex}_1`, type: 'theory', title: 'Теория', content: 'Содержание теории...' },
      //{ id: `lesson_${Date.now()}_${moduleIndex}_2`, type: 'assembly-practice', title: 'Практика сборки' },
      //{ id: `lesson_${Date.now()}_${moduleIndex}_3`, type: 'programming-theory', title: 'Теория программирования', content: 'Содержание теории программирования...' },
      //{ id: `lesson_${Date.now()}_${moduleIndex}_4`, type: 'programming-practice', title: 'Практика программирования' },
      //],
      // --- ---
      //progress: 0, // Начальный прогресс модуля
      //})),
      // --- ---
      progress: 0,
      modules: []
    };
    // --- ---

    // --- СОХРАНЯЕМ КУРС В localStorage ---
    const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
    const updatedCourses = [...allCourses, newCourse];
    localStorage.setItem('courses', JSON.stringify(updatedCourses));
    // --- ---

    // Перенаправляем на страницу списка курсов
    navigate('/courses');
  };

  // --- НОВОЕ: ФУНКЦИИ ДЛЯ РАБОТЫ С МОДУЛЯМИ ---
  const handleModuleChange = (index: number, field: keyof Omit<Module, 'id' | 'lessons' | 'progress'>, value: string) => {
    const updatedModules = [...modules];
    // @ts-ignore - игнорируем ошибку типизации для упрощения
    updatedModules[index][field] = value;
    setModules(updatedModules);
  };

  const addModule = () => {
    setModules([...modules, { title: 'Новый модуль', description: 'Описание нового модуля' }]);
  };

  const removeModule = (index: number) => {
    if (modules.length > 1) { // Не удаляем последний модуль
      const updatedModules = [...modules];
      updatedModules.splice(index, 1);
      setModules(updatedModules);
    }
  };
  // --- ---

  return (
    <div className="create-course-page">
      {/* Используем .container из globals.css */}
      <div className="container">
        <h1 style={{ color: 'var(--primary)' }}>Создать курс</h1>
        <form onSubmit={handleSubmit} className="create-course-form card">
          <div className="form-group">
            <label htmlFor="title">Название курса</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="Введите название курса"
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Описание курса</label>
            <textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
              rows={4}
              placeholder="Введите описание курса"
            />
          </div>
          <div className="form-group">
            <label htmlFor="coverUrl">URL обложки курса (необязательно)</label>
            <input
              type="url"
              id="coverUrl"
              value={coverUrl}
              onChange={e => setCoverUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* --- НОВОЕ: СЕКЦИЯ МОДУЛЕЙ --- */}
          <h2 style={{ color: 'var(--primary)', marginTop: 'var(--spacing-lg)' }}>Модули курса</h2>
          <div className="create-course-modules">
            {modules.map((module, index) => (
              <div key={index} className="create-course-module card" style={{ marginBottom: 'var(--spacing-md)' }}>
                <div className="form-group">
                  <label>Название модуля</label>
                  <input
                    type="text"
                    value={module.title}
                    onChange={e => handleModuleChange(index, 'title', e.target.value)}
                    required
                    placeholder="Введите название модуля"
                  />
                </div>
                <div className="form-group">
                  <label>Описание модуля</label>
                  <textarea
                    value={module.description}
                    onChange={e => handleModuleChange(index, 'description', e.target.value)}
                    required
                    rows={3}
                    placeholder="Введите описание модуля"
                  />
                </div>
                {/* --- НОВОЕ: КНОПКА УДАЛЕНИЯ МОДУЛЯ --- */}
                {modules.length > 1 && ( // Отображаем кнопку удаления, если модулей больше одного
                  <button
                    type="button"
                    onClick={() => removeModule(index)}
                    className="btn btn-outline"
                    style={{ marginTop: '10px' }}
                  >
                    Удалить модуль
                  </button>
                )}
                {/* --- --- */}
              </div>
            ))}
            <button
              type="button"
              onClick={addModule}
              className="btn btn-secondary"
              style={{ marginBottom: 'var(--spacing-md)' }}
            >
              Добавить модуль
            </button>
          </div>
          {/* --- КОНЕЦ СЕКЦИИ МОДУЛЕЙ --- */}

          <button type="submit" className="btn btn-primary">
            Создать курс
          </button>
        </form>
      </div>
    </div>
  );
}
