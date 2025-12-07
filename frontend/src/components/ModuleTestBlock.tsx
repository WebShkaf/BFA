// frontend/src/components/ModuleTestBlock.tsx
import React, { useState, useEffect } from 'react';
import { MODULE1_TEST } from '../data/module1Test';

interface ModuleTestBlockProps {
  lessonId: string;
  courseId: string;
  onComplete: () => void;
}

export default function ModuleTestBlock({ onComplete }: ModuleTestBlockProps) {
  const test = MODULE1_TEST;
  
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

    if (passed) {
      onComplete(); // ✅ только при успешной сдаче!
    }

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
      <div style={{ padding: '20px', background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <h2>Результаты теста</h2>
        <p>Правильных ответов: <strong>{correct} из {test.totalQuestions}</strong></p>
        <p>Проходной балл: <strong>{test.passingScore}</strong></p>
        {passed ? (
          <p style={{ color: '#4caf50' }}>✅ Поздравляем! Вы сдали тест.</p>
        ) : (
          <p style={{ color: '#f44336' }}>❌ К сожалению, вы не набрали достаточно баллов. Попробуйте через 3 дня.</p>
        )}
        {!passed && (
          <button onClick={() => window.location.reload()} style={{ marginTop: '10px' }}>
            Попробовать снова
          </button>
        )}
      </div>
    );
  }

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
      <h2>{test.title}</h2>
      <p style={{ textAlign: 'right', color: '#6a5acd', fontWeight: 'bold' }}>
        Осталось: <strong>{formatTime(timeLeft)}</strong>
      </p>

      <div style={{ marginTop: '20px' }}>
        {test.questions.map((q, i) => (
          <div key={q.id} style={{ marginBottom: '16px', padding: '12px', border: '1px solid #eee', borderRadius: '8px' }}>
            <h4>{i + 1}. {q.text}</h4>
            {q.options.map(opt => (
              <label key={opt.label} style={{ display: 'block', margin: '6px 0', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  checked={answers[q.id] === opt.label}
                  onChange={() => handleAnswerChange(q.id, opt.label)}
                  style={{ marginRight: '8px', accentColor: '#6a5acd' }}
                />
                {opt.label}) {opt.text}
              </label>
            ))}
          </div>
        ))}
      </div>

      <button
        onClick={handleSubmit}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          background: 'linear-gradient(90deg, #6a5acd, #9c8aff)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontWeight: 'bold',
          width: '100%'
        }}
      >
        Завершить тест
      </button>
    </div>
  );
}