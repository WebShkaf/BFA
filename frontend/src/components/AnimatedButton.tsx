import { useState, useRef } from 'react';

type AnimatedButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
};

export default function AnimatedButton({ children, onClick, disabled = false, style }: AnimatedButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <button
      ref={buttonRef}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => !disabled && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        padding: '12px 24px',
        background: 'var(--gradient-primary)', // Основной градиент
        border: 'none', // Убираем стандартную границу
        borderRadius: '8px',
        color: 'white', // Цвет текста
        position: 'relative',
        overflow: 'hidden',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: '1rem',
        fontWeight: 'bold',
        transition: 'all 0.3s ease', // Плавный переход для всех изменений
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', // Тень
        ...style,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'var(--gradient-button-hover)', // Градиент при наведении
          zIndex: -1,
          transition: 'opacity 0.3s ease',
          opacity: isHovered ? 1 : 0,
        }}
      />
      {children}
    </button>
  );
}