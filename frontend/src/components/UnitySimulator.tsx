// frontend/src/components/UnitySimulator.tsx
import React, { useEffect, useRef, useState } from 'react';
import '../styles/UnitySimulator.css';

interface UnitySimulatorProps {
  onComplete: () => void;
  width?: string;
  height?: string;
}

const UnitySimulator: React.FC<UnitySimulatorProps> = ({ 
  onComplete,
  width = "100%",
  height = "600px"
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) {
        return;
      }

      const { data } = event;
      
      switch (data.type) {
        case 'unity-ready':
          setProgress(10);
          break;
          
        case 'unity-loaded':
          setIsLoading(false);
          setProgress(100);
          break;
          
        case 'unity-error':
          console.error('Unity error:', data.error);
          setHasError(true);
          break;
          
        case 'mission-complete':
          console.log('Mission completed in Unity');
          onComplete();
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    
    // Загружаем iframe
    if (iframeRef.current) {
      iframeRef.current.src = '/unity-simulator.html';
    }
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [onComplete]);

  const sendMessageToUnity = (object: string, method: string, parameter?: string) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'unity-command',
        object,
        method,
        parameter
      }, '*');
    }
  };

  const handleRetry = () => {
    if (iframeRef.current) {
      setIsLoading(true);
      setHasError(false);
      iframeRef.current.src = '/unity-simulator.html';
    }
  };

  return (
    <div className="unity-simulator">
      <h2 className="simulator-title">3D Симулятор полета</h2>
      
      {isLoading && !hasError && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <div className="loading-text">Загрузка симулятора...</div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text">{progress}%</div>
        </div>
      )}
      
      {hasError && (
        <div className="error-message">
          <p>Ошибка при загрузке симулятора. Пожалуйста, обновите страницу или попробуйте позже.</p>
          <button onClick={handleRetry} className="retry-button">
            Попробовать снова
          </button>
        </div>
      )}
      
      <div className="unity-container" style={{ 
        width: "100%", 
        height: "calc(100vh - 200px)", // или другое значение, если нужно меньше
        position: 'relative', 
        border: '1px solid var(--border)', 
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden' // 👈 убираем скроллы
      }}>
      <iframe
        ref={iframeRef}
        src="/unity-simulator.html"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          backgroundColor: '#000',
          display: 'block'
      }}
    title="Drone Flight Simulator"
    allow="fullscreen; accelerometer; gyroscope; camera"
    onLoad={() => {
      setIsLoading(false);
      setProgress(100);
    }}
  />
</div>
      
      <div className="simulator-instructions">
        <p><strong>Управление:</strong> WASD для движения, q&e для поворота камеры</p>
        <p>Завершите миссию, следуя инструкциям внутри симулятора</p>
      </div>
      
      <button 
        onClick={onComplete} 
        className="btn btn-primary"
        disabled={isLoading || hasError}
        style={{ marginTop: '20px' }}
      >
        Завершить симуляцию
      </button>
    </div>
  );
};

export default UnitySimulator;