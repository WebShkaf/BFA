import { useState, useEffect } from 'react';

export default function CursorTrail() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        background: 'radial-gradient(trail, var(--gradient), transparent)',
        pointerEvents: 'none',
        left: position.x - 10,
        top: position.y - 10,
        zIndex: 9999,
        transition: 'transform 0.1s ease',
      }}
    />
  );
}