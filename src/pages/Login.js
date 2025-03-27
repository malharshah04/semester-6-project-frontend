import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(0);
   const [passwordVisible, setPasswordVisible] = useState(false);
  const navigate = useNavigate();
  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };
  // Add floating elements for extra craziness
  useEffect(() => {
    const createFloatingElement = () => {
      const element = document.createElement('div');
      element.className = 'floating-element';
      
      // Random size
      const size = Math.random() * 150 + 50;
      element.style.width = `${size}px`;
      element.style.height = `${size}px`;
      
      // Random position
      element.style.left = `${Math.random() * 100}%`;
      element.style.top = `${Math.random() * 100}%`;
      
      // Random color
      const colors = ['#ff6b6b', '#6b6bff', '#6bff6b', '#ff6bff', '#ffff6b'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      element.style.background = randomColor;
      
      // Random animation duration
      const duration = Math.random() * 20 + 10;
      element.style.animation = `float ${duration}s infinite alternate`;
      
      document.querySelector('.login-page').appendChild(element);
      
      // Remove after some time to avoid overloading the DOM
      setTimeout(() => {
        element.remove();
      }, duration * 1000);
    };
    
    // Create initial floating elements
    for (let i = 0; i < 10; i++) {
      createFloatingElement();
    }
    
    // Periodically create new elements
    const interval = setInterval(() => {
      createFloatingElement();
    }, 3000);
    
    // Check if user is already logged in
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData && userData.isLoggedIn) {
      navigate(userData.role === 'admin' ? '/admin' : '/user');
    }
    
    return () => clearInterval(interval);
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    try {
      const response = await axios.post('https://semester-6-project-backend.onrender.com/api/login', { email, password });
  
      if (response.data.success) {
        setSuccess(response.data.message);
        setError('');
        
        console.log("🔐 Token Received:", response.data.token);
        localStorage.setItem("token", response.data.token);
        const userRole = response.data.role || 'user';
        localStorage.setItem('userData', JSON.stringify({ isLoggedIn: true, email, role: userRole }));
        startCountdown(userRole);
      } else {
        setError(response.data.message);
        setSuccess('');
        // Add shake animation to form when error occurs
        const form = document.querySelector('form');
        form.classList.add('error-shake');
        setTimeout(() => {
          form.classList.remove('error-shake');
        }, 500);
      }
    } catch (err) {
      setError('Error logging in. Please try again.');
      setSuccess('');
      console.error("Login Error:", err);
    }
  };

  const handleGoogleLogin = async () => {
    const authInstance = getAuth();
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(authInstance, provider);
      const user = result.user;
      const idToken = await user.getIdToken();

      const response = await axios.post('https://semester-6-project-backend.onrender.com/api/google-login', { token: idToken });

      if (response.data.success) {
        console.log("🔐 Google Token Received:", response.data.token);
        
        localStorage.setItem("token", response.data.token);
        localStorage.setItem('userData', JSON.stringify({
          isLoggedIn: true,
          email: user.email,
          role: response.data.role || 'user', 
        }));

        setSuccess('Login successful! Redirecting...');
        setError('');
        startCountdown(response.data.role || 'user');
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      setError('Google login failed. Try again.');
      console.error("Google Login Error:", error);
    }
  };

  const startCountdown = (userRole) => {
    setCountdown(5);
    let timer = 5;
    const interval = setInterval(() => {
      if (timer === 0) {
        clearInterval(interval);
        navigate(userRole === 'admin' ? '/admin' : '/user');
      } else {
        setCountdown((prev) => prev - 1);
        timer--;
      }
    }, 1000);
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-items">
          <Link to="/" className="navbar-link">Home</Link>
          <Link to="/about" className="navbar-link">About</Link>
          <Link to="/features" className="navbar-link">Features</Link>
        </div>
        <div className="auth-buttons">
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/signup" className="signup-btn">Sign Up</Link>
        </div>
      </nav>

      <div className="login-page">
        <div className="login-container">
          <h1 className="login-title">Login</h1>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email:</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                placeholder="Enter your email" 
                className="input-field" 
              />
            </div>
            <div className="password-input-container">
              <div className='form-group'>
              <label>Password:</label>
              <input 
              type={passwordVisible ? "text" : "password"}
                
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                placeholder="Enter your password" 
                className="input-field" 
              /></div>
              <button 
                  type="button" 
                  className="password-toggle-btn"
                  onClick={togglePasswordVisibility}
                  aria-label={passwordVisible ? "Hide password" : "Show password"}
                >
                  {passwordVisible ? (
                    <span className="hide-password-icon">Hide</span>
                  ) : (
                    <span className="show-password-icon">Show</span>
                  )}
                </button> 
            </div>
            <button type="submit" className="login-button">Login</button>
          </form>

          <button onClick={handleGoogleLogin} className="google-login-btn">
            <img src="https://img.icons8.com/?size=512&id=17949&format=png" alt="Google logo" />
            Sign in with Google
          </button>

          {success && <p className="success-message">{success}</p>}
          {error && <p className="error-message">{error}</p>}
          {countdown > 0 && (
            <p className="redirect-countdown">
              Redirecting in <span>{countdown}</span><span></span> seconds...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;