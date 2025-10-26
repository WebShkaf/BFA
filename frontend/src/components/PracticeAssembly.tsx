// frontend/src/components/PracticeAssembly.tsx
import React, { useState } from 'react';
import { DndContext, DragEndEvent, DragOverlay, useDraggable, useDroppable } from '@dnd-kit/core';
import { CourseBlock } from '../types';
import '../styles/PracticeAssembly.css'; // Создадим отдельный файл стилей

// --- Тип для компонента дрона ---
type DroneComponent = {
  id: string;
  name: string;
  type: string;
  requiredForAssembly: boolean;
  description?: string;
  targetSlot?: string; // Например, для моторов: 'fl', 'fr', 'bl', 'br'
  // --- НОВОЕ: URL изображения компонента ---
  imageUrl?: string; // URL изображения компонента
  // --- ---
};

// --- Пример списка компонентов дрона с изображениями ---
// Убедись, что изображения находятся в public/assets/images/drone_components/
const DRONE_COMPONENTS: DroneComponent[] = [
  { id: 'frame', name: 'Рама', type: 'frame', requiredForAssembly: true, description: 'Основа дрона', imageUrl: '/assets/images/drone_components/frame.png' },
  { id: 'motor_fl', name: 'Мотор (Левый передний)', type: 'motor', requiredForAssembly: true, description: 'Левый передний', targetSlot: 'fl', imageUrl: '/assets/images/drone_components/motor.png' },
  { id: 'motor_fr', name: 'Мотор (Правый передний)', type: 'motor', requiredForAssembly: true, description: 'Правый передний', targetSlot: 'fr', imageUrl: '/assets/images/drone_components/motor.png' },
  { id: 'motor_bl', name: 'Мотор (Левый задний)', type: 'motor', requiredForAssembly: true, description: 'Левый задний', targetSlot: 'bl', imageUrl: '/assets/images/drone_components/motor.png' },
  { id: 'motor_br', name: 'Мотор (Правый задний)', type: 'motor', requiredForAssembly: true, description: 'Правый задний', targetSlot: 'br', imageUrl: '/assets/images/drone_components/motor.png' },
  { id: 'esc_fl', name: 'ESC (Левый передний)', type: 'esc', requiredForAssembly: true, description: 'Контроллер ЛП', targetSlot: 'fl', imageUrl: '/assets/images/drone_components/esc.png' },
  { id: 'esc_fr', name: 'ESC (Правый передний)', type: 'esc', requiredForAssembly: true, description: 'Контроллер ПП', targetSlot: 'fr', imageUrl: '/assets/images/drone_components/esc.png' },
  { id: 'esc_bl', name: 'ESC (Левый задний)', type: 'esc', requiredForAssembly: true, description: 'Контроллер ЛЗ', targetSlot: 'bl', imageUrl: '/assets/images/drone_components/esc.png' },
  { id: 'esc_br', name: 'ESC (Правый задний)', type: 'esc', requiredForAssembly: true, description: 'Контроллер ПЗ', targetSlot: 'br', imageUrl: '/assets/images/drone_components/esc.png' },
  { id: 'fc', name: 'Полётный контроллер', type: 'fc', requiredForAssembly: true, description: 'Мозг дрона', imageUrl: '/assets/images/drone_components/fc.png' },
  { id: 'battery', name: 'Аккумулятор', type: 'battery', requiredForAssembly: true, description: 'Источник питания', imageUrl: '/assets/images/drone_components/battery.png' },
  { id: 'prop_fl', name: 'Пропеллер (Левый передний)', type: 'propeller', requiredForAssembly: true, description: 'Левый передний', targetSlot: 'fl', imageUrl: '/assets/images/drone_components/propeller.png' },
  { id: 'prop_fr', name: 'Пропеллер (Правый передний)', type: 'propeller', requiredForAssembly: true, description: 'Правый передний', targetSlot: 'fr', imageUrl: '/assets/images/drone_components/propeller.png' },
  { id: 'prop_bl', name: 'Пропеллер (Левый задний)', type: 'propeller', requiredForAssembly: true, description: 'Левый задний', targetSlot: 'bl', imageUrl: '/assets/images/drone_components/propeller.png' },
  { id: 'prop_br', name: 'Пропеллер (Правый задний)', type: 'propeller', requiredForAssembly: true, description: 'Правый задний', targetSlot: 'br', imageUrl: '/assets/images/drone_components/propeller.png' },
  // ... можно добавить больше компонентов
];
// --- Конец списка компонентов ---

// --- Компонент "перетаскиваемого" элемента ---
interface DraggableComponentProps {
  id: string;
  name: string;
  description?: string;
  // --- НОВОЕ: URL изображения компонента ---
  imageUrl?: string;
  // --- ---
}

function DraggableComponent({ id, name, description, imageUrl }: DraggableComponentProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });

  const transformStyle = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      title={description}
      className="draggable-component"
      style={{
        padding: '10px',
        margin: '5px',
        // backgroundColor: 'var(--primary)', // Убираем сплошной цвет
        color: 'white',
        borderRadius: '8px',
        cursor: 'grab',
        userSelect: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        ...transformStyle,
      }}
    >
      {/* --- НОВОЕ: Отображение изображения компонента --- */}
      {imageUrl ? (
        <img src={imageUrl} alt={name} className="drone-component-image" />
      ) : (
        // fallback, если imageUrl нет
        <div className="drone-component-placeholder" style={{ width: '30px', height: '30px', backgroundColor: 'var(--primary)', borderRadius: '4px' }}></div>
      )}
      {/* --- --- */}
      <span className="drone-component-name">{name}</span>
    </div>
  );
}
// --- Конец DraggableComponent ---

// --- Компонент "области сборки" (рама дрона) ---
interface AssemblyFrameProps {
  placed: string[]; // Массив ID установленных компонентов
  onPlaceComponent: (id: string) => void; // Функция для вызова при установке компонента
}

function AssemblyFrame({ placed, onPlaceComponent }: AssemblyFrameProps) {
  const { setNodeRef } = useDroppable({
    id: 'frame-drop-area', // Уникальный ID области сброса
  });

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault(); // Позволяем сброс
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const componentId = event.dataTransfer.getData('text/plain');
    if (componentId && !placed.includes(componentId)) {
      onPlaceComponent(componentId);
    }
  };

  return (
    <div
      ref={setNodeRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="assembly-frame"
      // --- НОВЫЕ СТИЛИ ---
      style={{
        width: '300px',
        height: '300px',
        // border: '2px dashed var(--primary)', // Убираем сплошную рамку
        borderRadius: '12px',
        // backgroundColor: '#333', // Убираем темный фон
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-secondary)', // Используем цвет вторичного текста
        position: 'relative',
        backgroundImage: `url('/assets/images/drone_components/frame_background.png')`, // Фоновое изображение рамы
        backgroundSize: 'contain', // Изображение полностью помещается в контейнер
        backgroundPosition: 'center', // Центрируем изображение
        backgroundRepeat: 'no-repeat', // Не повторяем изображение
        boxShadow: '0 4px 12px var(--shadow)', // Добавляем тень
      }}
      // --- ---
    >
      {/* --- НОВОЕ: Отображение установленных компонентов на раме --- */}
      {placed.map(id => {
        const comp = DRONE_COMPONENTS.find(c => c.id === id);
        if (!comp) return null;

        // Определяем позицию компонента на раме (упрощённо)
        let positionStyle = {};
        if (comp.targetSlot) {
          switch (comp.targetSlot) {
            case 'fl':
              positionStyle = { top: '20%', left: '20%' };
              break;
            case 'fr':
              positionStyle = { top: '20%', right: '20%' };
              break;
            case 'bl':
              positionStyle = { bottom: '20%', left: '20%' };
              break;
            case 'br':
              positionStyle = { bottom: '20%', right: '20%' };
              break;
            default:
              // Для компонентов без конкретного слота (например, FC, Battery) размещаем по центру
              positionStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
          }
        } else {
          // Для компонентов без targetSlot (например, FC, Battery) размещаем по центру
          positionStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
        }

        return (
          <div
            key={id}
            className="placed-component"
            style={{
              position: 'absolute',
              ...positionStyle,
              width: '40px', // Фиксированная ширина
              height: '40px', // Фиксированная высота
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10, // Поверх рамы
            }}
            title={comp.description} // Подсказка при наведении
          >
            {/* --- Отображение изображения установленного компонента --- */}
            {comp.imageUrl ? (
              <img src={comp.imageUrl} alt={comp.name} className="placed-component-image" />
            ) : (
              // fallback, если imageUrl нет
              <div className="placed-component-placeholder" style={{ width: '100%', height: '100%', backgroundColor: 'var(--primary)', borderRadius: '4px' }}></div>
            )}
            {/* --- --- */}
          </div>
        );
      })}
      {/* --- --- */}
      {/* <span>Рама дрона<br />Установлено: {placed.length}</span> */}
    </div>
  );
}
// --- Конец AssemblyFrame ---

// --- Основной компонент PracticeAssembly ---
interface PracticeAssemblyProps {
  blockData: CourseBlock; // Данные блока
  onComplete: () => void; // Функция для вызова при завершении задачи блока
}

const PracticeAssembly: React.FC<PracticeAssemblyProps> = ({ blockData, onComplete }) => {
  const [placed, setPlaced] = useState<string[]>([]); // Массив ID установленных компонентов
  const [activeId, setActiveId] = useState<string | null>(null); // ID активного (перетаскиваемого) компонента

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    // Проверяем, что перетаскивание закончилось над 'frame-drop-area' и что компонент ещё не установлен
    if (over?.id === 'frame-drop-area' && !placed.includes(active.id as string)) {
      setPlaced(prev => [...prev, active.id as string]);
    }

    setActiveId(null); // Сбрасываем ID активного компонента
  };

  const handlePlaceComponent = (id: string) => {
    // Эта функция вызывается из AssemblyFrame при сбросе компонента
    if (!placed.includes(id)) {
      setPlaced(prev => [...prev, id]);
    }
  };

  const handleCheckAssembly = () => {
    // Проверим, все ли обязательные компоненты установлены
    const requiredComponents = DRONE_COMPONENTS.filter(c => c.requiredForAssembly).map(c => c.id);
    const allRequiredPlaced = requiredComponents.every(id => placed.includes(id));

    if (allRequiredPlaced) {
      alert('Поздравляем! Дрон собран правильно.');
      // Вызываем onComplete, переданный из Block.tsx
      onComplete();
    } else {
      alert('Не все обязательные компоненты установлены. Проверь список.');
    }
  };

  // Найдём активный компонент для DragOverlay
  const activeComponent = DRONE_COMPONENTS.find(c => c.id === activeId);

  return (
    <div className="practice-assembly">
      {/* --- НОВЫЙ ЗАГОЛОВОК --- */}
      <h2 className="practice-assembly-title" style={{ color: 'var(--primary)', marginBottom: 'var(--spacing-md)' }}>
        Практика: Сборка дрона - {blockData.title}
      </h2>
      {/* --- --- */}
      <p className="practice-assembly-description" style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
        Перетащите компоненты на раму дрона.
      </p>

      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        {/* --- Палитра компонентов --- */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h3 className="components-palette-title" style={{ color: 'var(--primary)', marginBottom: 'var(--spacing-sm)' }}>Компоненты</h3>
          <DndContext onDragEnd={handleDragEnd} onDragStart={(e) => setActiveId(e.active.id as string)}>
            {DRONE_COMPONENTS
              .filter(c => c.id !== 'frame') // Исключаем раму из палитры
              .map(comp => (
                <DraggableComponent
                  key={comp.id}
                  id={comp.id}
                  name={comp.name}
                  description={comp.description}
                  // --- ПЕРЕДАЁМ URL изображения ---
                  imageUrl={comp.imageUrl}
                  // --- ---
                />
              ))}
            <DragOverlay>
              {activeId ? (
                <div style={{
                  padding: '12px',
                  // backgroundColor: 'var(--primary)', // Убираем сплошной цвет
                  color: 'white',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 8px var(--shadow)', // Добавляем тень
                  fontWeight: 'bold',
                }}>
                  {/* --- Отображение изображения в DragOverlay --- */}
                  {activeComponent?.imageUrl ? (
                    <img src={activeComponent.imageUrl} alt={activeComponent.name} style={{ width: '30px', height: '30px' }} />
                  ) : (
                    // fallback, если imageUrl нет
                    <div style={{ width: '30px', height: '30px', backgroundColor: 'var(--primary)', borderRadius: '4px' }}></div>
                  )}
                  {/* --- --- */}
                  <span>{activeComponent?.name}</span>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
        {/* --- --- */}

        {/* --- Область сборки --- */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h3 className="assembly-frame-title" style={{ color: 'var(--primary)', marginBottom: 'var(--spacing-sm)' }}>Рама дрона</h3>
          <AssemblyFrame placed={placed} onPlaceComponent={handlePlaceComponent} />
        </div>
        {/* --- --- */}
      </div>

      {/* --- Кнопка проверки --- */}
      <div style={{ marginTop: '30px' }}>
        <button
          onClick={handleCheckAssembly}
          // disabled={placed.length === 0} // Отключаем, если ничего не установлено
          style={{
            padding: '12px 24px',
            // background: placed.length > 0 ? 'var(--success)' : 'var(--primary)', // Меняем цвет в зависимости от состояния
            background: 'var(--gradient-primary)', // Используем градиент
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'opacity 0.2s ease, transform 0.2s ease', // Плавные переходы
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.9';
            e.currentTarget.style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          Проверить сборку
        </button>
      </div>
      {/* --- --- */}
    </div>
  );
};

export default PracticeAssembly;