// frontend/src/pages/ModuleTestPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ModuleTest } from '../types/index.ts';
import '../styles/ModuleTestPage.css';

interface ModuleTestPageProps {
  test: ModuleTest;
  courseId: string;
}

export default function ModuleTestPage({ test, courseId }: ModuleTestPageProps) {
  const navigate = useNavigate();
  const moduleId = test.moduleId; // 'm1_intro'

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(test.timeLimitMinutes! * 60);
  const [showResults, setShowResults] = useState(false);

  // Таймер
  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const handleAnswerChange = (questionId: string, optionLabel: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionLabel }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length !== test.totalQuestions) {
      if (!window.confirm('Вы ответили не на все вопросы. Продолжить?')) return;
    }

    const correctCount = test.questions.filter(q => answers[q.id] === q.correctOption).length;
    const passed = correctCount >= test.passingScore;

    // Сохраняем результат
    localStorage.setItem(`test_result_${test.id}`, JSON.stringify({
      testId: test.id,
      moduleId,
      courseId,
      timestamp: Date.now(),
      correctCount,
      total: test.totalQuestions,
      passed
    }));

    // Обновляем статус урока в localStorage
    const coursesData = JSON.parse(localStorage.getItem('courses') || '[]');
    const updated = coursesData.map((c: any) => {
      if (c.id === courseId) {
        return {
          ...c,
          modules: c.modules.map((m: any) => {
            if (m.id === moduleId) {
              return {
                ...m,
                lessons: m.lessons.map((l: any) => 
                  l.id === 't1_test' ? { ...l, completed: passed } : l
                )
              };
            }
            return m;
          })
        };
      }
      return c;
    });
    localStorage.setItem('courses', JSON.stringify(updated));

    setShowResults(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (showResults) {
    const correctCount = test.questions.filter(q => answers[q.id] === q.correctOption).length;
    const passed = correctCount >= test.passingScore;

    return (
      <div className="lesson-page">
        <div className="lesson-header">
          <button onClick={() => navigate(`/course/${courseId}/module/${moduleId}`)} className="btn-back">
            Назад к модулю
          </button>
          <h2>Результаты теста</h2>
        </div>

        <div className={`result-card ${passed ? 'passed' : 'failed'}`}>
          <h3>{passed ? '✅ Поздравляем!' : '❌ Не пройдено'}</h3>
          <p>Правильных ответов: <strong>{correctCount} из {test.totalQuestions}</strong></p>
          <p>Проходной балл: <strong>{test.passingScore}</strong></p>
          {passed ? (
            <p>Вы успешно завершили модуль! Можете перейти к следующему.</p>
          ) : (
            <p>Повторите материал и попробуйте снова через 3 дня.</p>
          )}
        </div>

        <div className="result-actions">
          <button className="btn-back" onClick={() => navigate(`/course/${courseId}`)}>
            Вернуться к курсу
          </button>
          {passed && (
            <button className="btn-continue" onClick={() => navigate(`/course/${courseId}`)}>
              Перейти к Модулю 2
            </button>
          )}
        </div>
      </div>
    );
  }

  // Основной интерфейс теста
  return (
    <div className="lesson-page">
      <div className="lesson-header">
        <button onClick={() => navigate(`/course/${courseId}/module/${moduleId}`)} className="btn-back">
          Назад к модулю
        </button>
        <h2>{test.title}</h2>
      </div>

      <div className="lesson-card progress-card">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${Math.round((Object.keys(answers).length / test.totalQuestions) * 100)}%` }}></div>
        </div>
        <p className="timer">Осталось: <strong>{formatTime(timeLeft)}</strong></p>
      </div>

      <div className="questions-container">
        {test.questions.map((q, index) => (
          <div key={q.id} className="question-card">
            <h4>{index + 1}. {q.text}</h4>
            <div className="options">
              {q.options.map(opt => (
                <label key={opt.label} className="option-label">
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    checked={answers[q.id] === opt.label}
                    onChange={() => handleAnswerChange(q.id, opt.label)}
                  />
                  <span>{opt.label}) {opt.text}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button className="btn-continue" onClick={handleSubmit}>
        Завершить тест
      </button>
    </div>
  );
}