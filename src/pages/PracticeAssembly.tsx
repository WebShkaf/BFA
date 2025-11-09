import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';

type DroneComponent = {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
};

const DRONE_COMPONENTS: DroneComponent[] = [
  { id: 'frame', name: 'Рама', description: 'Основа дрона' },
  { id: 'motor_fl', name: 'Мотор (Левый передний)', description: 'Двигает пропеллер' },
  { id: 'motor_fr', name: 'Мотор (Правый передний)', description: 'Двигает пропеллер' },
  { id: 'motor_bl', name: 'Мотор (Левый задний)', description: 'Двигает пропеллер' },
  { id: 'motor_br', name: 'Мотор (Правый задний)', description: 'Двигает пропеллер' },
  { id: 'esc', name: 'ESC (Контроллеры)', description: 'Контроллеры моторов' },
  { id: 'fc', name: 'Полётный контроллер', description: 'Мозг дрона' },
  { id: 'battery', name: 'Аккумулятор', description: 'Источник питания' },
  { id: 'propellers', name: 'Пропеллеры', description: 'Создаёт тягу' },
];

// 🎯 Схема сборки: каждый слот ожидает конкретный компонент
const ASSEMBLY_SLOTS = [
  { id: 'slot_fl', label: 'Левый передний', expected: 'motor_fl' },
  { id: 'slot_fr', label: 'Правый передний', expected: 'motor_fr' },
  { id: 'slot_bl', label: 'Левый задний', expected: 'motor_bl' },
  { id: 'slot_br', label: 'Правый задний', expected: 'motor_br' },
  { id: 'slot_fc', label: 'Центр', expected: 'fc' },
  { id: 'slot_battery', label: 'Питание', expected: 'battery' },
  { id: 'slot_esc', label: 'Контроллеры', expected: 'esc' },
  { id: 'slot_prop', label: 'Пропеллеры', expected: 'propellers' },
];

// 📦 Перетаскиваемый компонент
function DraggableComponent({ component }: { component: DroneComponent }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: component.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        position: 'fixed' as const,
        zIndex: 1000,
      }
    : {};

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        padding: '10px',
        margin: '5px',
        backgroundColor: 'var(--primary)',
        color: 'white',
        borderRadius: '8px',
        cursor: 'grab',
        userSelect: 'none',
        ...style,
      }}
    >
      {component.name}
    </div>
  );
}

// 🎯 Слот сборки
function AssemblySlot({ slotId, label, placedComponent, expectedComponentId }: {
  slotId: string;
  label: string;
  placedComponent: DroneComponent | null;
  expectedComponentId: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: slotId });

  const isCorrect = placedComponent?.id === expectedComponentId;
  const borderColor = isCorrect
    ? 'var(--secondary)' // зелёный — правильно
    : isOver
    ? 'var(--primary-light)' // фиолетовый — при наведении
    : 'var(--border)';

  return (
    <div
      ref={setNodeRef}
      style={{
        width: '120px',
        height: '80px',
        border: `2px dashed ${borderColor}`,
        borderRadius: '8px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isCorrect ? 'rgba(133, 234, 36, 0.1)' : 'transparent',
        transition: 'border 0.2s, background 0.2s',
      }}
    >
      <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
        {label}
      </small>
      {placedComponent && (
        <div
          style={{
            marginTop: '4px',
            padding: '4px',
            backgroundColor: isCorrect ? 'var(--secondary)' : 'var(--error)',
            color: '#000',
            borderRadius: '4px',
            fontSize: '0.75rem',
          }}
        >
          {placedComponent.name.split(' ')[0]}
        </div>
      )}
    </div>
  );
}

export default function PracticeAssembly() {
  const [placed, setPlaced] = useState<Record<string, string>>({}); // slotId → componentId
  const [activeId, setActiveId] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const slotId = over.id as string;
    const componentId = active.id as string;

    // Проверяем: совпадает ли компонент со слотом?
    const expected = ASSEMBLY_SLOTS.find(s => s.id === slotId)?.expected;
    const isCorrect = expected === componentId;

    if (isCorrect) {
      // ✅ Правильно — размещаем
      setPlaced(prev => ({ ...prev, [slotId]: componentId }));
    }
    // ❌ Неправильно — ничего не делаем (компонент исчезает, так как не сохранён)

    setActiveId(null);
  };

  const handleReset = () => {
    setPlaced({});
    setCompleted(false);
  };

  const handleCheck = () => {
    const allCorrect = ASSEMBLY_SLOTS.every(
      slot => placed[slot.id] === slot.expected
    );

    if (allCorrect) {
      setCompleted(true);
      // Здесь можно вызвать: navigate('/next'), сохранить прогресс и т.д.
    } else {
      alert('Сборка неполная или содержит ошибки. Все компоненты возвращены.');
      handleReset(); // 👈 ключевое: сброс при ошибке!
    }
  };

  const placedComponents: Record<string, DroneComponent> = {};
  for (const [slotId, compId] of Object.entries(placed)) {
    const comp = DRONE_COMPONENTS.find(c => c.id === compId);
    if (comp) placedComponents[slotId] = comp;
  }

  const activeComponent = DRONE_COMPONENTS.find(c => c.id === activeId);

  return (
    <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ color: 'var(--primary)' }}>Практика: Сборка дрона</h1>
      <p>Перетащите компоненты в правильные слоты на раме.</p>

      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', marginTop: '20px' }}>
        {/* Палитра */}
        <div style={{ flex: 1, minWidth: '280px' }}>
          <h3 style={{ color: 'var(--primary)' }}>Компоненты</h3>
          <DndContext
            onDragEnd={handleDragEnd}
            onDragStart={(e) => setActiveId(e.active.id as string)}
          >
            {DRONE_COMPONENTS.filter(c => !ASSEMBLY_SLOTS.some(s => s.expected === c.id))
              .map(comp => (
                <DraggableComponent key={comp.id} component={comp} />
              ))}
            <DragOverlay>
              {activeComponent && (
                <div
                  style={{
                    padding: '10px',
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                  }}
                >
                  {activeComponent.name}
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>

        {/* Слоты сборки */}
        <div style={{ flex: 2, minWidth: '300px' }}>
          <h3 style={{ color: 'var(--primary)' }}>Рама дрона</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '20px',
              padding: '20px',
              backgroundColor: 'var(--surface)',
              borderRadius: '12px',
              border: '2px solid var(--primary)',
            }}
          >
            {ASSEMBLY_SLOTS.map(slot => (
              <AssemblySlot
                key={slot.id}
                slotId={slot.id}
                label={slot.label}
                expectedComponentId={slot.expected}
                placedComponent={placedComponents[slot.id] || null}
              />
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '30px', display: 'flex', gap: '12px' }}>
        <button
          onClick={handleCheck}
          disabled={completed}
          style={{
            padding: '12px 24px',
            background: completed ? 'var(--secondary)' : 'var(--primary)',
            color: '#000',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
            opacity: completed ? 0.8 : 1,
          }}
        >
          {completed ? '✅ Курс завершён!' : 'Проверить сборку'}
        </button>
        {!completed && (
          <button
            onClick={handleReset}
            style={{
              padding: '12px 24px',
              background: 'transparent',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            Сбросить
          </button>
        )}
      </div>

      {completed && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <p style={{ color: 'var(--secondary)', fontSize: '1.2rem' }}>
            🎉 Отлично! Дрон собран правильно. Вы можете перейти к следующему уроку.
          </p>
          {/* Здесь можно добавить кнопку "Далее" с маршрутизацией */}
        </div>
      )}
    </div>
  );
}