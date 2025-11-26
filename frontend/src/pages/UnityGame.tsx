import React, { useState } from 'react';
import '../styles/UnityGame.css';

const UnityGame: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const toggleFullscreen = (): void => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`game-container ${isFullscreen ? 'fullscreen' : ''}`}>
      <div className="unity-container">
        <object
          data="unity-sim/index.html"
          type="text/html"
          width="100%"
          height="100%"
          className="unity-frame"
        >
          Ваш браузер не поддерживает элемент object.
        </object>
      </div>
      <button onClick={toggleFullscreen} className="fullscreen-btn">
        {isFullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'}
      </button>
    </div>
  );
};

export default UnityGame;