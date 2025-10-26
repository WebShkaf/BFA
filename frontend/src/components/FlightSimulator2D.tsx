// frontend/src/components/FlightSimulator2D.tsx
import React, { useEffect, useRef } from 'react';
import { FlightCommand, DroneState } from '../types';
import'./FlightSimulator2D';// Импортируем стили

interface FlightSimulator2DProps {
  commands: FlightCommand[];
  onComplete: () => void;
}

const FlightSimulator2D: React.FC<FlightSimulator2DProps> = ({ commands, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const droneStateRef = useRef<DroneState>({
    x: 150,
    y: 150,
    angle: 0,
    altitude: 0,
    isFlying: false,
  });
  const trajectoryRef = useRef<{x: number, y: number}[]>([{ x: 150, y: 150 }]);
  const animationRef = useRef<number | null>(null);
  const currentCommandIndexRef = useRef(0);

  // --- НОВОЕ: Ref для изображения дрона ---
  const droneImageRef = useRef<HTMLImageElement | null>(null);
  // --- ---

  // --- НОВОЕ: Загрузка изображения дрона ---
  useEffect(() => {
    const img = new Image();
    // Укажи правильный путь к изображению дрона в public/assets/images/
    img.src = '/assets/images/drone_img.png'; // Или .svg, .jpg
    img.onload = () => {
      droneImageRef.current = img; // Сохраняем ссылку на загруженное изображение
      console.log('Изображение дрона загружено');
      // Перерисовываем canvas, если изображение загрузилось позже первого рендера
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          draw(ctx);
        }
      }
    };
    img.onerror = (err) => {
      console.error('Ошибка загрузки изображения дрона:', err);
      // Можно установить флаг ошибки и отобразить примитив в случае ошибки
    };

    // Функция очистки при размонтировании компонента
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []); // Пустой массив зависимостей означает, что эффект выполнится только один раз
  // --- ---

  const draw = (ctx: CanvasRenderingContext2D) => {
    if (!canvasRef.current) return;

    // Очищаем canvas
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    // Рисуем траекторию
    if (trajectoryRef.current.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trajectoryRef.current[0].x, trajectoryRef.current[0].y);
      for (let i = 1; i < trajectoryRef.current.length; i++) {
        ctx.lineTo(trajectoryRef.current[i].x, trajectoryRef.current[i].y);
      }
      ctx.strokeStyle = 'var(--secondary)'; // Используем цвет из CSS переменных
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // --- НОВОЕ: Рисуем дрон ---
    const state = droneStateRef.current;
    if (droneImageRef.current) {
      // Сохраняем текущее состояние контекста
      ctx.save();

      // Перемещаем начало координат в центр дрона
      ctx.translate(state.x, state.y);

      // Поворачиваем контекст на угол дрона (в радианах)
      ctx.rotate((state.angle * Math.PI) / 180);

      // Рисуем изображение дрона
      // drawImage(image, dx, dy, dWidth, dHeight)
      // dx, dy - координаты, где рисовать (левый верхний угол)
      // Для центрирования нужно сдвинуть на половину ширины/высоты
      const imgWidth = 40; // Ширина изображения на канвасе
      const imgHeight = 40; // Высота изображения на канвасе

      ctx.drawImage(
        droneImageRef.current,
        -imgWidth / 2, // dx: сдвигаем влево на половину ширины
        -imgHeight / 2, // dy: сдвигаем вверх на половину высоты
        imgWidth, // dWidth: ширина на канвасе
        imgHeight // dHeight: высота на канвасе
      );

      // Восстанавливаем состояние контекста
      ctx.restore();
    } else {
      // Fallback: если изображение не загрузилось, рисуем примитив
      const droneSize = 10;
      ctx.save();
      ctx.translate(state.x, state.y);
      ctx.rotate((state.angle * Math.PI) / 180); // Поворачиваем контекст

      // Простой рисунок дрона (квадрат с указателем вперёд)
      ctx.fillStyle = state.isFlying ? 'var(--success)' : 'var(--danger)'; // Зелёный если летит, красный если нет
      ctx.fillRect(-droneSize / 2, -droneSize / 2, droneSize, droneSize);

      // Указатель вперёд (треугольник)
      ctx.beginPath();
      ctx.moveTo(droneSize / 2, 0); // Кончик носа
      ctx.lineTo(-droneSize / 2, -droneSize / 2); // Левое крыло
      ctx.lineTo(-droneSize / 2, droneSize / 2);  // Правое крыло
      ctx.closePath();
      ctx.fillStyle = 'white';
      ctx.fill();

      ctx.restore(); // Восстанавливаем трансформацию
    }
    // --- ---
  };

  const executeCommand = (command: FlightCommand) => {
    const state = droneStateRef.current;
    let newState = { ...state };

    switch (command.command) {
      case 'takeoff':
        newState.isFlying = true;
        newState.altitude = command.value ?? 10;
        console.log('Takeoff command executed');
        break;
      case 'land':
        newState.isFlying = false;
        newState.altitude = 0;
        console.log('Land command executed');
        break;
      case 'moveForward':
        const distance = command.value ?? 10;
        const angleRad = (newState.angle * Math.PI) / 180;
        newState.x += Math.cos(angleRad) * distance;
        newState.y += Math.sin(angleRad) * distance;
        // Ограничиваем дрон в пределах canvas (например, 300x300)
        newState.x = Math.max(10, Math.min(290, newState.x));
        newState.y = Math.max(10, Math.min(290, newState.y));
        console.log(`Move forward command executed, new pos: ${newState.x}, ${newState.y}`);
        break;
      case 'turnLeft':
        const turnAngleLeft = command.value ?? 90;
        newState.angle = (newState.angle - turnAngleLeft + 360) % 360; // Обеспечиваем 0-360
        console.log(`Turn left command executed, new angle: ${newState.angle}`);
        break;
      case 'turnRight':
        const turnAngleRight = command.value ?? 90;
        newState.angle = (newState.angle + turnAngleRight) % 360; // Обеспечиваем 0-360
        console.log(`Turn right command executed, new angle: ${newState.angle}`);
        break;
      case 'holdAltitude':
        // В 2D симуляторе высота не отображается, но можно логировать
        console.log(`Hold altitude command executed, altitude: ${command.value}`);
        break;
      case 'limitSpeed':
        // В упрощённой симуляции скорость не моделируется, но можно логировать
        console.log(`Limit speed command executed, speed: ${command.value}`);
        break;
      default:
        console.warn(`Unknown command: ${command.command}`);
    }

    droneStateRef.current = newState;
    trajectoryRef.current.push({ x: newState.x, y: newState.y });

    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        draw(ctx);
      }
    }
  };

  const animate = () => {
    if (currentCommandIndexRef.current >= commands.length) {
      // Симуляция завершена
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      onComplete(); // Уведомляем родителя
      return;
    }

    const command = commands[currentCommandIndexRef.current];
    executeCommand(command);
    currentCommandIndexRef.current += 1;

    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (commands.length > 0) {
      // Сброс состояния симуляции
      droneStateRef.current = {
        x: 150,
        y: 150,
        angle: 0,
        altitude: 0,
        isFlying: false,
      };
      trajectoryRef.current = [{ x: 150, y: 150 }];
      currentCommandIndexRef.current = 0;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          draw(ctx); // Перерисовываем пустой canvas
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    }
  }, [commands]);

  return (
    <div className="flight-simulator-2d">
      <h3 style={{ color: 'var(--primary)', marginBottom: 'var(--spacing-sm)' }}>2D Симуляция полёта</h3>
      <div className="simulator-canvas-container" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="simulator-canvas"
          style={{ display: 'block', background: '#f0f4f8' }}
        />
      </div>
      <div className="simulator-info" style={{ marginTop: 'var(--spacing-sm)', color: 'var(--text-secondary)', fontSize: 'var(--font-size-small)' }}>
        Команда {currentCommandIndexRef.current + 1} из {commands.length}
      </div>
    </div>
  );
};

export default FlightSimulator2D;
