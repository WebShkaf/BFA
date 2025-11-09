import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function IntroVideo() {
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleTimeUpdate = () => {
    if (videoRef.current?.duration) {
      setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
    }
  };

  const handleSkip = () => navigate('/auth');
  const handleEnded = () => setIsPlaying(false);

  return (
    <div style={{ padding: '40px', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: '25px', color: 'var(--primary)' }}>Добро пожаловать в DroneLearn!</h1>

      <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 8px 24px var(--shadow)' }}>
        <video
          ref={videoRef}
          width="100%"
          autoPlay
          controls={false}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        >
          <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4" />
        </video>

        <div style={{ height: '8px', background: '#ddd', cursor: 'pointer' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.1s' }}></div>
        </div>
      </div>

      <button
        onClick={handleSkip}
        style={{
          marginTop: '25px',
          padding: '12px 32px',
          fontSize: '1.1rem',
          background: isPlaying ? 'var(--primary)' : 'var(--success)',
          color: '#fff',
          border: 'none',
          borderRadius: '30px',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        {isPlaying ? 'Пропустить' : 'Продолжить'}
      </button>
    </div>
  );
}