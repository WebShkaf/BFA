// frontend/src/components/TheoryBlock.tsx
import React, { useState, useEffect } from 'react';
import { CourseBlock } from '../types'; // Импортируем тип CourseBlock
import '../styles/TheoryBlock.css'; // Создадим отдельный файл стилей

interface TheoryBlockProps {
  blockData: CourseBlock; // Данные блока теории
  onComplete: () => void; // Функция для вызова при завершении просмотра теории
}

const TheoryBlock: React.FC<TheoryBlockProps> = ({ blockData, onComplete }) => {
  const [isContentLoaded, setIsContentLoaded] = useState(false); // Состояние для отслеживания, можно ли "продолжить"

  // --- ЭФФЕКТ ДЛЯ ИМИТАЦИИ ЗАГРУЗКИ КОНТЕНТА ---
  useEffect(() => {
    // Имитируем загрузку контента (например, видео)
    const timer = setTimeout(() => {
      setIsContentLoaded(true); // После "загрузки" активируем кнопку "Продолжить"
    }, 2000); // 2 секунды имитации загрузки

    // Функция очистки таймера при размонтировании компонента
    return () => clearTimeout(timer);
  }, []); // Пустой массив зависимостей означает, что эффект выполнится только один раз
  // --- ---

  const handleComplete = () => {
    // Вызываем функцию onComplete, переданную из родительского компонента (Block.tsx)
    onComplete();
  };

  return (
    <div className="theory-block">
      <h2 className="theory-block-title" style={{ color: 'var(--primary)' }}>
        {blockData.title}
      </h2>

      <div className="theory-block-content">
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
        {/* --- --- */}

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
              // --- ---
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
              // --- ---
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
          // --- ---
        )}
        {/* --- --- */}

        {/* --- КНОПКА "ПРОДОЛЖИТЬ" --- */}
        <div className="theory-block-actions" style={{ marginTop: 'var(--spacing-lg)' }}>
          <button
            onClick={handleComplete}
            disabled={!isContentLoaded} // Отключаем кнопку, пока контент не "загрузился"
            className="btn btn-primary"
            style={{
              padding: '12px 24px',
              background: isContentLoaded ? 'var(--gradient-primary)' : '#cccccc', // Меняем цвет в зависимости от состояния
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-lg)',
              cursor: isContentLoaded ? 'pointer' : 'not-allowed',
              fontWeight: 'bold',
            }}
          >
            {isContentLoaded ? 'Продолжить' : 'Загрузка контента...'}
          </button>
        </div>
        {/* --- --- */}
      </div>
    </div>
  );
};

export default TheoryBlock;
