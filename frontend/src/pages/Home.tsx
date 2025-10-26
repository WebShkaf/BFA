// frontend/src/pages/Home.tsx
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Home.css';

const Home = () => {
  const { user } = useAuth();


  return (
      <div className="BackGround">
      <div className="home-page">
      <div className="container">
        <div className="home-content card">
          <h1 className="home-title">
            Добро пожаловать в <span style={{ color: 'var(--primary-light)' }}>Build&Fly Academy</span>!
          </h1>
          <p className="home-description">
            Здесь вы научитесь собирать и программировать дронов.
            Получите практические навыки в области электроники, механики и программирования.
          </p>
          <div className="home-actions">
            {user ? (
              <Link to="/courses" className="btn btn-primary">
                Начать обучение
              </Link>
            ) : (
              <Link to="/auth" className="btn btn-primary">
                Войти в систему
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
    </div>
    
  );
};

export default Home;
