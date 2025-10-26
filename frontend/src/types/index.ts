// frontend/src/types/index.ts

// --- Тип для пользователя ---
export type User = {
  id?: string; // Опционально, если ID генерируется бэкендом
  name: string;
  email: string;
  password?: string; // Для локального хранения, НЕ передавать на бэкенд напрямую
  role?: 'student' | 'teacher' | 'admin'; // Роль пользователя
  // Можно добавить avatarUrl, dateJoined и т.д.
};

// --- Тип для блока курса ---
export type CourseBlock = {
  id: string;
  // Уточнённые и актуальные типы блоков, соответствующие новым компонентам
  type: 'theory' | 'assembly-practice' | 'programming-theory' | 'programming-practice';
  title: string;
  content?: string; // Для теории и теории программирования
  mediaUrl?: string; // Для видео/изображений в теории и теории программирования
  // targetSlot?: string; // Опционально, если нужно для практики сборки
};

// --- Тип для курса ---
export type Course = {
  id: string;
  title: string;
  description: string;
  coverUrl?: string; // URL обложки курса
  blocks: CourseBlock[]; // Массив блоков
  progress: number; // Общий прогресс курса (0-100)
  // userId?: string; // Опционально, если курсы привязаны к пользователю (позже)
};

// --- Тип для прогресса по конкретному блоку (для будущего использования) ---
export type BlockProgress = {
  courseId: string;
  blockId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  // Можно добавить время начала, время окончания, результат и т.д.
};

// --- Тип для общего состояния прогресса пользователя (для будущего использования с Context API или Redux) ---
export type UserProgress = {
  userId: string;
  courseProgress: Record<string, number>; // Ключ - courseId, значение - общий прогресс
  blockProgress: BlockProgress[]; // Массив прогресса по блокам
};

// --- Тип для команды, сгенерированной из Blockly (для симулятора) ---
export type FlightCommand = {
  command: 'takeoff' | 'land' | 'moveForward' | 'turnLeft' | 'turnRight' | 'holdAltitude' | 'limitSpeed';
  value?: number; // Значение параметра команды (например, дистанция, угол, высота)
};

// --- Тип для состояния дрона в симуляторе ---
export type DroneState = {
  x: number;
  y: number;
  angle: number; // Угол поворота в градусах
  altitude: number; // Высота (в условных единицах)
  isFlying: boolean;
};
