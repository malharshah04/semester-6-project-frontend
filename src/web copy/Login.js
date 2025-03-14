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
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData && userData.isLoggedIn) {
      navigate(userData.role === 'admin' ? '/admin' : '/user');
    }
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
      const idToken = await user.getIdToken(); // Get Firebase ID token

      const response = await axios.post('https://semester-6-project-backend.onrender.com/api/google-login', { token: idToken });

      if (response.data.success) {
        console.log("🔐 Google Token Received:", response.data.token);
        
        // Store the received JWT token just like manual login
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
      <nav className="navbar about-navbar">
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
            <div className="form-group">
              <label>Password:</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                placeholder="Enter your password" 
                className="input-field" 
              />
            </div>
            <button type="submit" className="login-button">Login</button>
          </form>

          <button onClick={handleGoogleLogin} className="google-login-btn">
            <img src="https://img.icons8.com/?size=512&id=17949&format=png" alt="Google logo" /> 
            Sign in with Google
          </button>

          {success && <p className="success-message">{success}</p>}
          {error && <p className="error-message">{error}</p>}
          {countdown > 0 && <p>Redirecting in {countdown} seconds...</p>}
        </div>
      </div>
    </div>
  );
}

export default Login;
