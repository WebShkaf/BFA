// frontend/src/types.ts

// --- Типы для курсов, модулей и уроков ---

// Тип для одного урока
export type Lesson = {
  id: string;
  type: 'theory' | 'assembly-practice' | 'programming-theory' | 'programming-practice' | '3d-simulator' | 'test'; // Добавлены возможные типы
  title: string;
  content?: string[]; // Для теории
  mediaUrl?: string; // Для теории
  // Добавьте другие поля, специфичные для урока, если необходимо
  completed: boolean; // Статус завершения урока
};
// Тип одного вопроса теста
export type TestQuestion = {
  id: string; // Уникальный ID вопроса, например: 'q1', 'q2'
  text: string; // Текст вопроса
  options: {
    label: string; // Например: 'A', 'B', 'C', 'D'
    text: string;  // Вариант ответа
  }[];
  correctOption: string; // Правильный вариант (например: 'B')
  explanation?: string; // Пояснение (опционально)
};

// Тип всего теста
export type ModuleTest = {
  id: string; // Например: 'test_m1'
  moduleId: string; // Например: 'm1_intro'
  title: string;
  passingScore: number; // Минимальный % или количество правильных ответов (например: 20 из 25 = 80%)
  totalQuestions: number;
  timeLimitMinutes?: number; // Ограничение по времени (опционально)
  questions: TestQuestion[];
};

// Тип для одного модуля
export type Module = { // Используем имя Module
  id: string;
  title: string;
  description: string;
  lessons: Lesson[]; // Массив уроков в модуле
  progress: number; // Прогресс модуля (0-100)
};

// Тип для всего курса
export type Course = {
  id: string;
  title: string;
  description: string;
  coverUrl: string; // URL обложки курса
  modules: Module[]; // Массив модулей в курсе
  progress: number; // Общий прогресс курса (0-100)
};

// --- АЛЬТЕРНАТИВНО: Если в будущем CourseBlock будет отличаться от Lesson, можно определить отдельно ---
// export type CourseBlock = Omit<Lesson, 'completed'> & { // Например, если блок не содержит статуса завершения
//   // Дополнительные поля для CourseBlock, если есть
// };
// --- ПОКА ЧТО: Просто делаем CourseBlock синонимом Lesson ---
export type CourseBlock = Lesson; // Синоним для Lesson, так как структура совпадает в вашем коде

// --- Типы для симулятора (остаются без изменений) ---
export type FlightCommand = {
  command: string; // Например, 'forward', 'turn_left', 'takeoff', 'land'
  value?: number; // Параметр команды (например, расстояние, угол)
  // Добавьте другие поля, если необходимо
};

export type DroneState = {
  x: number;
  y: number;
  angle: number; // Угол поворота в градусах
  altitude: number; // Высота (для 2D условно)
  isFlying: boolean; // Статус полёта
};

// --- Тип для пользователя (остаётся без изменений) ---
export type User = {
  id?: string; // Опционально, если ID генерируется бэкендом
  name: string;
  email: string;
  password?: string; // Для локального хранения, НЕ передавать на бэкенд напрямую
  role?: 'student' | 'teacher' | 'admin'; // Роль пользователя
  // Можно добавить avatarUrl, dateJoined и т.д.
};