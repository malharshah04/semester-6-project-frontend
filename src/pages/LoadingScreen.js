import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LoadingScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const hasPlayedFromImage = sessionStorage.getItem('playedFromImage');

    if (!hasPlayedFromImage) {
      sessionStorage.setItem('playedFromImage', 'true');
    }

    // Redirect to home after 4 seconds (reduce video time)
    const timeout = setTimeout(() => {
      navigate('/');
    }, 2000); // Adjust video time if needed

    return () => clearTimeout(timeout);
  }, [navigate]);

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <video 
        src="/loading.mp4#t=0,4" // Trim video to 4 seconds
        autoPlay 
        muted 
        playsInline
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
};

export default LoadingScreen;
