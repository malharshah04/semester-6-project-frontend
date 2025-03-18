import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LoadingScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to Home after 5 seconds (or when video ends)
    const timer = setTimeout(() => {
      navigate('/');
    }, 5000); // Adjust time based on video length

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <video 
        src="/loading.mp4" 
        autoPlay 
        muted 
        onEnded={() => navigate('/')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
};

export default LoadingScreen;
