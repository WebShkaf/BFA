// frontend/src/pages/CreateCourse.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Course, CourseBlock } from '../types';
//import './CreateCourse.css'; // Импортируем стили

export default function CreateCourse() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState(''); // URL обложки
  const [blocks, setBlocks] = useState<Omit<CourseBlock, 'id'>[]>([
    { type: 'theory', title: '', content: '' },
    { type: 'assembly-practice', title: '' },
    { type: 'programming-theory', title: '', content: '' },
    { type: 'programming-practice', title: '' },
  ]);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // --- СОЗДАЁМ НОВЫЙ КУРС ---
    const newCourse: Course = {
      id: Date.now().toString(), // Простой способ генерации ID
      title,
      description,
      coverUrl: coverUrl || 'https://via.placeholder.com/320x160/5c3ec0/white?text=Новый+курс', // Заглушка
      blocks: blocks.map((block, index) => ({
        ...block,
        id: `block_${Date.now()}_${index}`, // Генерируем уникальный ID для блока
      })),
      progress: 0,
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

  const handleBlockChange = (index: number, field: keyof CourseBlock, value: string) => {
    const updatedBlocks = [...blocks];
    // @ts-ignore - игнорируем ошибку типизации для упрощения
    updatedBlocks[index][field] = value;
    setBlocks(updatedBlocks);
  };

  const addBlock = () => {
    setBlocks([...blocks, { type: 'theory', title: '', content: '' }]);
  };

  const removeBlock = (index: number) => {
    if (blocks.length > 1) { // Не удаляем последний блок
      const updatedBlocks = [...blocks];
      updatedBlocks.splice(index, 1);
      setBlocks(updatedBlocks);
    }
  };

  return (
    <div className="create-course-page">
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

          <h2 style={{ color: 'var(--primary)', marginTop: 'var(--spacing-lg)' }}>Блоки курса</h2>
          {blocks.map((block, index) => (
            <div key={index} className="course-block card" style={{ marginBottom: 'var(--spacing-md)' }}>
              <div className="form-group">
                <label>Тип блока</label>
                <select
                  value={block.type}
                  onChange={e => handleBlockChange(index, 'type', e.target.value as any)}
                >
                  <option value="theory">Теория</option>
                  <option value="assembly-practice">Практика сборки</option>
                  <option value="programming-theory">Теория программирования</option>
                  <option value="programming-practice">Практика программирования</option>
                </select>
              </div>
              <div className="form-group">
                <label>Название блока</label>
                <input
                  type="text"
                  value={block.title}
                  onChange={e => handleBlockChange(index, 'title', e.target.value)}
                  required
                  placeholder="Введите название блока"
                />
              </div>
              {(block.type === 'theory' || block.type === 'programming-theory') && (
                <div className="form-group">
                  <label>Содержание блока</label>
                  <textarea
                    value={block.content || ''}
                    onChange={e => handleBlockChange(index, 'content', e.target.value)}
                    rows={3}
                    placeholder="Введите текст теории..."
                  />
                </div>
              )}
              <button
                type="button"
                onClick={() => removeBlock(index)}
                className="btn btn-outline"
                style={{ marginTop: '10px' }}
              >
                Удалить блок
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addBlock}
            className="btn btn-secondary"
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            Добавить блок
          </button>
          <button type="submit" className="btn btn-primary">
            Создать курс
          </button>
        </form>
      </div>
    </div>
  );
}
