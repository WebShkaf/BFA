// frontend/src/components/FlightSimulator2D.tsx
// frontend/src/components/FlightSimulator2D.tsx (фрагмент с правильной загрузкой фона)
import React, { useEffect, useRef } from 'react';
import { FlightCommand, DroneState } from '../types/index.ts';
//import './FlightSimulator2D.css';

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

  // --- Refs для изображений ---
  const droneImageRef = useRef<HTMLImageElement | null>(null);
  const imageLoadErrorRef = useRef(false); // Флаг ошибки загрузки изображения дрона
  const mapImageRef = useRef<HTMLImageElement | null>(null); // <-- НОВОЕ: Ref для изображения карты
  // --- ---

  // --- useEffect для загрузки изображений ---
  useEffect(() => {
    console.log('FlightSimulator2D: useEffect для загрузки изображений запущен');

    // --- ЗАГРУЗКА ИЗОБРАЖЕНИЯ ДРОНА ---
    const droneImg = new Image();
    droneImg.src = '/assets/images/drone_simulator/drone_top_view.png';
    droneImg.onload = () => {
      droneImageRef.current = droneImg;
      imageLoadErrorRef.current = false;
      console.log('FlightSimulator2D: Изображение дрона загружено');
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          draw(ctx);
        }
      }
    };
    droneImg.onerror = (err) => {
      console.error('FlightSimulator2D: Ошибка загрузки изображения дрона:', err);
      imageLoadErrorRef.current = true;
      droneImageRef.current = null;
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          draw(ctx);
        }
      }
    };
    // --- ---

    // --- НОВОЕ: ЗАГРУЗКА ИЗОБРАЖЕНИЯ КАРТЫ ---
    const mapImg = new Image();
    mapImg.src = '/assets/images/forest_map.jpg'; // <-- УКАЖИ ПРАВИЛЬНЫЙ ПУТЬ
    mapImg.onload = () => {
      mapImageRef.current = mapImg; // <-- Сохраняем ссылку на загруженное изображение карты
      console.log('FlightSimulator2D: Изображение карты леса загружено');
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          draw(ctx);
        }
      }
    };
    mapImg.onerror = (err) => {
      console.error('FlightSimulator2D: Ошибка загрузки изображения карты леса:', err);
      mapImageRef.current = null; // <-- Сбрасываем ссылку на изображение карты
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          draw(ctx);
        }
      }
    };
    // --- ---

    // Функция очистки при размонтировании компонента
    return () => {
      console.log('FlightSimulator2D: useEffect для загрузки изображений очищен');
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []); // Пустой массив зависимостей означает, что эффект выполнится только один раз
  // --- ---

  // --- Функция отрисовки на canvas ---
  const draw = (ctx: CanvasRenderingContext2D) => {
    if (!canvasRef.current) return;

    console.log('FlightSimulator2D: draw() called');
    const canvasWidth = canvasRef.current.width;
    const canvasHeight = canvasRef.current.height;

    // --- ОЧИЩАЕМ CANVAS ---
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    console.log('FlightSimulator2D: canvas cleared');
    // --- ---

    // --- НОВОЕ: РИСУЕМ ФОН КАРТЫ ---
    if (mapImageRef.current) {
      // Рисуем изображение карты на весь canvas
      // drawImage(image, dx, dy, dWidth, dHeight)
      ctx.drawImage(mapImageRef.current, 0, 0, canvasWidth, canvasHeight);
      console.log('FlightSimulator2D: Forest map background drawn');
    } else {
      // Fallback: если изображение карты не загрузилось, рисуем простой фон
      ctx.fillStyle = '#f0f4f8'; // Светлый фон из globals.css
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      console.log('FlightSimulator2D: Fallback background drawn');
    }
    // --- ---

    // --- РИСУЕМ ТРАЕКТОРИЮ ---
    if (trajectoryRef.current.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trajectoryRef.current[0].x, trajectoryRef.current[0].y);
      for (let i = 1; i < trajectoryRef.current.length; i++) {
        ctx.lineTo(trajectoryRef.current[i].x, trajectoryRef.current[i].y);
      }
      ctx.strokeStyle = 'var(--secondary)'; // Используем цвет из CSS переменных
      ctx.lineWidth = 2;
      ctx.stroke();
      console.log('FlightSimulator2D: Trajectory drawn');
    }
    // --- ---

    // --- РИСУЕМ ДРОН ---
    const state = droneStateRef.current;
    console.log('FlightSimulator2D: Drawing drone at', state.x, state.y, 'angle:', state.angle);

    if (droneImageRef.current && !imageLoadErrorRef.current) {
      console.log('FlightSimulator2D: Using loaded image for drone');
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
      console.log('FlightSimulator2D: Drone image drawn');

      // Восстанавливаем состояние контекста
      ctx.restore();
    } else {
      // Fallback: если изображение не загрузилось, рисуем примитив
      console.log('FlightSimulator2D: Drone image not loaded, drawing fallback primitive');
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
      console.log('FlightSimulator2D: Fallback drone primitive drawn');
    }
    // --- ---
  };
  // --- ---
  // --- ---

  // --- Функция выполнения команды ---
 // frontend/src/components/FlightSimulator2D.tsx (фрагмент executeCommand с отладкой)
const executeCommand = (command: FlightCommand) => {
  console.log('FlightSimulator2D: Executing command:', command);
  const state = droneStateRef.current;
  let newState = { ...state }; // Создаём копию текущего состояния

  switch (command.command) {
    case 'takeoff':
      newState.isFlying = true;
      newState.altitude = command.value ?? 10;
      console.log('FlightSimulator2D: Takeoff command executed');
      break;
    case 'land':
      newState.isFlying = false;
      newState.altitude = 0;
      console.log('FlightSimulator2D: Land command executed');
      break;
    case 'moveForward':
      const distance = command.value ?? 10;
      const angleRad = (newState.angle * Math.PI) / 180;
      newState.x += Math.cos(angleRad) * distance;
      newState.y += Math.sin(angleRad) * distance;
      // Ограничиваем дрон в пределах canvas (например, 300x300)
      newState.x = Math.max(10, Math.min(290, newState.x));
      newState.y = Math.max(10, Math.min(290, newState.y));
      console.log(`FlightSimulator2D: Move forward command executed, new pos: ${newState.x}, ${newState.y}`);
      break;
    case 'turnLeft':
      const turnAngleLeft = command.value ?? 90;
      newState.angle = (newState.angle - turnAngleLeft + 360) % 360; // Обеспечиваем 0-360
      console.log(`FlightSimulator2D: Turn left command executed, new angle: ${newState.angle}`);
      break;
    case 'turnRight':
      const turnAngleRight = command.value ?? 90;
      newState.angle = (newState.angle + turnAngleRight) % 360; // Обеспечиваем 0-360
      console.log(`FlightSimulator2D: Turn right command executed, new angle: ${newState.angle}`);
      break;
    case 'holdAltitude':
      // В 2D симуляторе высота не отображается, но можно логировать
      console.log(`FlightSimulator2D: Hold altitude command executed, altitude: ${command.value}`);
      break;
    case 'limitSpeed':
      // В упрощённой симуляции скорость не моделируется, но можно логировать
      console.log(`FlightSimulator2D: Limit speed command executed, speed: ${command.value}`);
      break;
    default:
      console.warn(`FlightSimulator2D: Unknown command: ${command.command}`);
  }

  // --- ОБНОВЛЯЕМ СОСТОЯНИЕ ДРОНА ---
  console.log('FlightSimulator2D: Updating droneStateRef.current from', droneStateRef.current, 'to', newState);
  droneStateRef.current = newState; // <-- ВАЖНО: Обновляем ref
  // --- ---

  // --- ОБНОВЛЯЕМ ТРАЕКТОРИЮ ---
  trajectoryRef.current.push({ x: newState.x, y: newState.y });
  console.log('FlightSimulator2D: Trajectory updated, length:', trajectoryRef.current.length);
  // --- ---

  // --- ПЕРЕРИСОВЫВАЕМ CANVAS ---
  // Проверяем, есть ли canvasRef и ctx
  if (canvasRef.current) {
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      console.log('FlightSimulator2D: Calling draw() from executeCommand with updated state');
      draw(ctx); // <-- ВАЖНО: Вызываем draw с обновлённым состоянием
    } else {
      console.warn('FlightSimulator2D: ctx is null in executeCommand');
    }
  } else {
    console.warn('FlightSimulator2D: canvasRef.current is null in executeCommand');
  }
  // --- ---
};
// --- ---

  // --- Функция анимации ---
  const animate = () => {
    console.log('FlightSimulator2D: animate() called, command index:', currentCommandIndexRef.current);
    // --- ПРОВЕРКА НА ЗАВЕРШЕНИЕ ---
    if (currentCommandIndexRef.current >= commands.length) {
      // Симуляция завершена
      console.log('FlightSimulator2D: Simulation complete');
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      onComplete(); // Уведомляем родителя
      return;
    }
    // --- ---

    // --- ВЫПОЛНЕНИЕ КОМАНДЫ ---
    const command = commands[currentCommandIndexRef.current];
    executeCommand(command);
    currentCommandIndexRef.current += 1; // Увеличиваем индекс КАЖДЫЙ РАЗ
    console.log('FlightSimulator2D: Command index incremented to:', currentCommandIndexRef.current);
    // --- ---

    // --- ЗАПЛАНИРОВАТЬ СЛЕДУЮЩИЙ КАДР ---
    // ВАЖНО: requestAnimationFrame ДОЛЖЕН быть В КОНЦЕ animate()
    animationRef.current = requestAnimationFrame(animate);
    console.log('FlightSimulator2D: requestAnimationFrame scheduled for next frame');
    // --- ---
  };
  // --- ---

  // --- useEffect ДЛЯ КОМАНД ---
  useEffect(() => {
    console.log('FlightSimulator2D: useEffect для commands запущен', commands);
    if (commands.length > 0) {
      // --- СБРОС СОСТОЯНИЯ СИМУЛЯЦИИ ---
      droneStateRef.current = {
        x: 150,
        y: 150,
        angle: 0,
        altitude: 0,
        isFlying: false,
      };
      trajectoryRef.current = [{ x: 150, y: 150 }]; // <-- ИНИЦИАЛИЗИРУЕМ ТОЧКУ СТАРТА
      currentCommandIndexRef.current = 0;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      animationRef.current = null; // <-- ВАЖНО: Обнуляем ref

      // Перерисовываем canvas
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          console.log('FlightSimulator2D: Initial draw() called from useEffect[commands]');
          draw(ctx); // Перерисовываем пустой canvas
        } else {
          console.warn('FlightSimulator2D: ctx is null in useEffect[commands]');
        }
      } else {
        console.warn('FlightSimulator2D: canvasRef.current is null in useEffect[commands]');
      }

      // Запускаем анимацию
      animationRef.current = requestAnimationFrame(animate);
      console.log('FlightSimulator2D: First requestAnimationFrame scheduled');
      // --- ---
    } else {
      // Если команд нет, останавливаем симуляцию
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    }

    // --- ФУНКЦИЯ ОЧИСТКИ ---
    return () => {
      console.log('FlightSimulator2D: useEffect для commands очищен');
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
    // --- ---
  }, [commands]); // Зависимость только от commands
  // --- ---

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

    {/* --- НОВОЕ: Строка с информацией о дроне --- */}
    <div className="simulator-info" style={{ marginTop: 'var(--spacing-sm)', color: 'var(--text-secondary)', fontSize: 'var(--font-size-small)' }}>
      {/* Координаты и угол */}
      <p style={{ margin: '0 0 var(--spacing-xs) 0' }}>
        <strong>Координаты:</strong> X: {Math.round(droneStateRef.current.x)}, Y: {Math.round(droneStateRef.current.y)}, Угол: {Math.round(droneStateRef.current.angle)}°
      </p>
      {/* Высота и статус */}
      <p style={{ margin: '0' }}>
        <strong>Высота:</strong> {Math.round(droneStateRef.current.altitude)}м, 
        <strong> Статус:</strong> {droneStateRef.current.isFlying ? 'Летит' : 'На земле'}
      </p>
    </div>
    {/* --- КОНЕЦ НОВОГО --- */}

    <div className="simulator-command-counter" style={{ marginTop: 'var(--spacing-sm)', color: 'var(--text-secondary)', fontSize: 'var(--font-size-small)' }}>
      Команда {currentCommandIndexRef.current + 1} из {commands.length}
    </div>
  </div>
);
};

export default FlightSimulator2D;
