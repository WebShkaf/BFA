// frontend/src/pages/Profile.tsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Course } from '../types';
import '../styles/Profile.css';

const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = () => {
      try {
        const allCourses: Course[] = JSON.parse(localStorage.getItem('courses') || '[]');
        setCourses(allCourses);
      } catch (err) {
        console.error('Ошибка при загрузке курсов:', err);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfileData();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) {
    return <div className="profile-page">Пожалуйста, войдите в систему.</div>;
  }

  if (loading) {
    return <div className="profile-page">Загрузка профиля...</div>;
  }

  const totalCourses = courses.length;
  const completedCourses = courses.filter(c => c.progress === 100).length;
  const inProgressCourses = courses.filter(c => c.progress > 0 && c.progress < 100).length;

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header card">
          <div className="profile-avatar">
            <div
              className="avatar-initials"
              style={{
                background: 'var(--gradient-accent)',
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                fontWeight: 'bold',
                color: 'white',
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="profile-info">
            <h1>{user.name}</h1>
            <p className="profile-email">{user.email}</p>
            <div className="profile-stats">
              <div className="stat">
                <span className="stat-number">{totalCourses}</span>
                <span className="stat-label">Всего курсов</span>
              </div>
              <div className="stat">
                <span className="stat-number">{completedCourses}</span>
                <span className="stat-label">Завершено</span>
              </div>
              <div className="stat">
                <span className="stat-number">{inProgressCourses}</span>
                <span className="stat-label">В процессе</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-content">
          <div className="profile-section card">
            <h2>Мои курсы</h2>
            {courses.length === 0 ? (
              <p>Вы пока не записаны ни на один курс.</p>
            ) : (
              <div className="profile-courses-list">
                {courses.map(course => (
                  <div key={course.id} className="profile-course-item">
                    <div className="profile-course-info">
                      <h3>{course.title}</h3>
                      <p>{course.description}</p>
                    </div>
                    <div className="profile-course-progress">
                      <div className="progress-bar">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                      <span className="progress-text">{course.progress}%</span>
                    </div>
                    <Link
                      to={`/course/${course.id}`}
                      className="btn btn-outline"
                    >
                      Продолжить
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="profile-footer">
          <button onClick={handleLogout} className="btn btn-primary">
            Выйти из системы
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
