// frontend/src/components/TheoryBlock.tsx
import React, { useState, useEffect } from 'react';
import { Lesson } from '../types/index.ts'; // Импортируем тип CourseBlock
import '../styles/TheoryBlock.css'; // Импортируем стили

interface TheoryBlockProps {
  blockData: Lesson; // Данные блока теории
  onComplete: () => void; // Функция для вызова при завершении просмотра теории
}

const TheoryBlock: React.FC<TheoryBlockProps> = ({ blockData, onComplete }) => {
  const [isContentLoaded, setIsContentLoaded] = useState(false); // Состояние для отслеживания, можно ли "продолжить"

  // --- ЭФФЕКТ ДЛЯ ИМИТАЦИИ ЗАГРУЗКИ КОНТЕНТА ---
  useEffect(() => {
    console.log('TheoryBlock: useEffect для имитации загрузки контента запущен');

    // Имитируем загрузку контента (например, видео)
    const timer = setTimeout(() => {
      setIsContentLoaded(true); // После "загрузки" активируем кнопку "Продолжить"
      console.log('TheoryBlock: Контент загружен, кнопка "Продолжить" активна');
    }, 2000); // 2 секунды имитации загрузки

    // Функция очистки таймера при размонтировании компонента
    return () => {
      console.log('TheoryBlock: useEffect для имитации загрузки контента очищен');
      clearTimeout(timer);
    };
  }, []); // Пустой массив зависимостей означает, что эффект выполнится только один раз
  // --- ---

  const handleComplete = () => {
    console.log('TheoryBlock: handleComplete called');
    // Вызываем функцию onComplete, переданную из родительского компонента (Block.tsx)
    onComplete();
  };

  return (
    <div className="theory-block">
      {/* Используем .container из globals.css для центрирования контента */}
      <div className="container">
        {/* --- ЗАГОЛОВОК БЛОКА ТЕОРИИ --- */}
        <div className="theory-block-header card">
          <h2 className="theory-block-title" style={{ color: 'var(--primary)' }}>
            {blockData.title}
          </h2>
          {/* Прогресс-бар блока теории */}
          <div className="theory-block-progress">
            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{ width: `${isContentLoaded ? 100 : 0}%` }} // Простая логика: 0% или 100%
              ></div>
            </div>
            <span className="progress-text">{isContentLoaded ? 100 : 0}%</span>
          </div>
        </div>
        {/* --- КОНЕЦ ЗАГОЛОВКА БЛОКА ТЕОРИИ --- */}

        {/* --- ОСНОВНОЙ КОНТЕНТ БЛОКА ТЕОРИИ --- */}
        <div className="theory-block-content card">
          {/* --- ОТОБРАЖЕНИЕ ТЕКСТА ТЕОРИИ --- */}
          {blockData.content ? (
            <div
              className="theory-text"
              dangerouslySetInnerHTML={{ __html: blockData.content }} // Позволяет отображать HTML
              style={{
                lineHeight: 1.6,
                color: 'var(--text)',
                marginBottom: 'var(--spacing-lg)',
              }}
            />
          ) : (
            <p className="theory-text-placeholder" style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
              Текст теории отсутствует.
            </p>
          )}
          {/* --- КОНЕЦ ОТОБРАЖЕНИЯ ТЕКСТА ТЕОРИИ --- */}

          {/* --- ОТОБРАЖЕНИЕ МЕДИА (ВИДЕО/ИЗОБРАЖЕНИЕ) --- */}
          {blockData.mediaUrl ? (
            <div className="theory-media" style={{ marginBottom: 'var(--spacing-lg)' }}>
              {/* Проверяем тип медиа по расширению URL (упрощённо) */}
              {blockData.mediaUrl.match(/\.(mp4|webm|ogg)$/i) ? (
                // --- ВИДЕО ---
                <video
                  width="100%"
                  controls
                  style={{
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <source src={blockData.mediaUrl} type={`video/${blockData.mediaUrl.split('.').pop()?.toLowerCase()}`} />
                  Ваш браузер не поддерживает видео.
                </video>
                // --- КОНЕЦ ВИДЕО ---
              ) : (
                // --- ИЗОБРАЖЕНИЕ ---
                <img
                  src={blockData.mediaUrl}
                  alt={blockData.title}
                  style={{
                    width: '100%',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                  }}
                />
                // --- КОНЕЦ ИЗОБРАЖЕНИЕ ---
              )}
            </div>
          ) : (
            // --- ЗАГЛУШКА ДЛЯ МЕДИА ---
            <div className="theory-media-placeholder" style={{ marginBottom: 'var(--spacing-lg)' }}>
              <div
                style={{
                  width: '100%',
                  height: '200px',
                  backgroundColor: '#f0f0f0',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  fontSize: 'var(--font-size-large)',
                }}
              >
                Медиафайл отсутствует
              </div>
            </div>
            // --- КОНЕЦ ЗАГЛУШКИ ДЛЯ МЕДИА ---
          )}
          {/* --- КОНЕЦ ОТОБРАЖЕНИЯ МЕДИА --- */}

          {/* --- КНОПКА "ПРОДОЛЖИТЬ" --- */}
          <div className="theory-block-actions" style={{ marginTop: 'var(--spacing-lg)' }}>
            <button
              onClick={handleComplete}
              disabled={!isContentLoaded} // Отключаем кнопку, пока контент не "загрузился"
              className="btn btn-primary" // Используем стили из globals.css
              style={{
                padding: '12px 24px',
                background: isContentLoaded ? 'var(--gradient-primary)' : '#cccccc', // Меняем цвет в зависимости от состояния
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: isContentLoaded ? 'pointer' : 'not-allowed',
                fontWeight: 'bold',
              }}
            >
              {isContentLoaded ? 'Продолжить' : 'Загрузка контента...'}
            </button>
          </div>
          {/* --- КОНЕЦ КНОПКИ "ПРОДОЛЖИТЬ" --- */}
        </div>
        {/* --- КОНЕЦ ОСНОВНОГО КОНТЕНТА БЛОКА ТЕОРИИ --- */}
      </div>
    </div>
  );
};

export default TheoryBlock;
