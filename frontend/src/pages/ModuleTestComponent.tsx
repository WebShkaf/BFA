// frontend/src/pages/ModuleTestComponent.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ModuleTest } from '../types/index.tsx';
import '../styles/ModuleTestPage.css';

interface ModuleTestComponentProps {
  test: ModuleTest;
  courseId: string;
}

export default function ModuleTestComponent({ test, courseId }: ModuleTestComponentProps) {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(test.timeLimitMinutes! * 60);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const handleAnswerChange = (qId: string, label: string) => {
    setAnswers(prev => ({ ...prev, [qId]: label }));
  };

  const handleSubmit = () => {
    if (Object.keys(answers).length !== test.totalQuestions) {
      if (!window.confirm('Ответили не на все вопросы. Продолжить?')) return;
    }

    const correct = test.questions.filter(q => answers[q.id] === q.correctOption).length;
    const passed = correct >= test.passingScore;

    // Сохраняем результат
    localStorage.setItem(`test_result_${test.id}`, JSON.stringify({
      testId: test.id,
      moduleId: test.moduleId,
      courseId,
      timestamp: Date.now(),
      correct,
      total: test.totalQuestions,
      passed
    }));

    // Помечаем урок как завершённый (только если сдан)
    const courses = JSON.parse(localStorage.getItem('courses') || '[]');
    const updated = courses.map((c: any) => {
      if (c.id === courseId) {
        return {
          ...c,
          modules: c.modules.map((m: any) => {
            if (m.id === test.moduleId) {
              return {
                ...m,
                lessons: m.lessons.map((l: any) =>
                  l.id === test.id ? { ...l, completed: passed } : l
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

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (showResults) {
    const correct = test.questions.filter(q => answers[q.id] === q.correctOption).length;
    const passed = correct >= test.passingScore;

    return (
      <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
        {/* Заголовок */}
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
          <h1 style={{ color: 'var(--primary)', fontSize: '1.5rem', margin: '0' }}>Результаты теста</h1>
        </div>

        {/* Результат */}
        <div style={{
          background: '#fff',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          marginBottom: '20px',
          borderLeft: `6px solid ${passed ? '#4caf50' : '#f44336'}`
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: passed ? '#4caf50' : '#f44336' }}>
            {passed ? '✅ Поздравляем!' : '❌ Не пройдено'}
          </h3>
          <p style={{ margin: '8px 0' }}>
            Правильных ответов: <strong>{correct} из {test.totalQuestions}</strong>
          </p>
          <p style={{ margin: '8px 0' }}>
            Проходной балл: <strong>{test.passingScore}</strong>
          </p>
          {passed ? (
            <p style={{ margin: '8px 0' }}>Вы успешно завершили модуль!</p>
          ) : (
            <p style={{ margin: '8px 0' }}>Повторите материал и попробуйте снова через 3 дня.</p>
          )}
        </div>

        {/* Кнопки */}
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <button
            onClick={() => navigate(`/course/${courseId}`)}
            style={{
              padding: '12px 24px',
              background: '#f5f5f5',
              color: 'var(--text)',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              flexGrow: 1,
              minWidth: '150px',
            }}
          >
            Вернуться к курсу
          </button>
          {passed && (
            <button
              onClick={() => navigate(`/course/${courseId}`)}
              style={{
                padding: '12px 24px',
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                flexGrow: 1,
                minWidth: '150px',
              }}
            >
              Перейти к Модулю 2
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Заголовок */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
        <h1 style={{ color: 'var(--primary)', fontSize: '1.5rem', margin: '0' }}>{test.title}</h1>
        <div style={{ height: '6px', background: '#e0e0e0', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}>
          <div
            className="progress-fill"
            style={{
              width: `${Math.round((Object.keys(answers).length / test.totalQuestions) * 100)}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #6a5acd, #9c8aff)',
            }}
          ></div>
        </div>
        <p style={{ textAlign: 'right', fontSize: '0.9rem', color: '#6a5acd', fontWeight: 'bold', marginTop: '5px' }}>
          Осталось: <strong>{formatTime(timeLeft)}</strong>
        </p>
      </div>

      {/* Вопросы */}
      <div style={{ marginBottom: '20px' }}>
        {test.questions.map((q, i) => (
          <div key={q.id} style={{
            background: '#fff',
            padding: '16px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            marginBottom: '16px'
          }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#333' }}>{i + 1}. {q.text}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {q.options.map(opt => (
                <label key={opt.label} style={{
                  padding: '10px 12px',
                  background: '#f9f9f9',
                  border: `1px solid ${answers[q.id] === opt.label ? '#6a5acd' : '#ddd'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'all 0.2s'
                }}>
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    checked={answers[q.id] === opt.label}
                    onChange={() => handleAnswerChange(q.id, opt.label)}
                    style={{ marginRight: '8px', accentColor: '#6a5acd' }}
                  />
                  <span>{opt.label}) {opt.text}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Кнопка "Завершить тест" */}
      <button
        onClick={handleSubmit}
        style={{
          width: '100%',
          padding: '12px',
          background: 'linear-gradient(90deg, #6a5acd, #9c8aff)',
          color: '#fff',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '1.1rem',
          transition: 'all 0.2s',
          boxShadow: '0 4px 12px rgba(106, 90, 205, 0.3)'
        }}
      >
        Завершить тест
      </button>
    </div>
  );
}