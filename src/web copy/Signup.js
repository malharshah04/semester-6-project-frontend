import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { auth, googleProvider, signInWithPopup, createUserWithEmailAndPassword } from "../firebaseConfig";
import "./Signup.css";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [countdown, setCountdown] = useState(5);
  const [redirecting, setRedirecting] = useState(false);
  const navigate = useNavigate();

  const passwordRequirements = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setPasswordError("");

    // Check if password meets requirements
    if (password === name || password === email) {
      setPasswordError("Password cannot be the same as your name or email.");
      return;
    }
    if (!passwordRequirements.test(password)) {
      setPasswordError("Password must be at least 8 characters, contain 1 uppercase letter, 1 number, and 1 special character.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const token = await userCredential.user.getIdToken();

      // Hardcode role as "user" since it's no longer selectable
      const signupData = {
        name,
        email,
        token,
        password,
        role: "user", // Always send "user" as the role
      };

      const response = await axios.post("https://semester-6-project-backend.onrender.com/api/signup", signupData);

      if (response.data.success) {
        setSuccess("Signup successful! Redirecting to login...");
        setRedirecting(true);
      } else {
        setError(response.data.message || "Signup failed. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Error signing up. Please try again.");
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!result.user) throw new Error("Google authentication failed");

      const token = await result.user.getIdToken();

      // Hardcode role as "user" during Google signup as well
      const googleSignupData = {
        name: result.user.displayName,
        email: result.user.email,
        token,
        role: "user", // Always send "user" as the role
      };

      const response = await axios.post("https://semester-6-project-backend.onrender.com/api/google-signup", googleSignupData);

      if (response.data.success) {
        setSuccess("Google Signup successful!");
        setRedirecting(true);
      } else {
        throw new Error(response.data.message || "Signup failed. Try again.");
      }
    } catch (error) {
      setError(error.message || "Google Signup failed. Please try again.");
    }
  };

  useEffect(() => {
    if (redirecting && countdown > 0) {
      const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      navigate("/login");
    }
  }, [countdown, redirecting, navigate]);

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
          <Link to="/signup" className="signup-btn active">Sign Up</Link>
        </div>
      </nav>

      <div className="signup-page">
        <div className="signup-container">
          <h1 className="signup-title">User Signup</h1>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name:</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Enter your name" className="input-field" />
            </div>
            <div className="form-group">
              <label>Email:</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Enter your email" className="input-field" />
            </div>
            <div className="form-group">
              <label>Password:</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password" className="input-field" />
              {passwordError && <p className="error-message">{passwordError}</p>}
            </div>

            {/* No Role Selection */}
            {/* Role is hardcoded as "user", so no need for a dropdown */}

            <button type="submit" className="signup-button">Signup</button>
          </form>

          <button className="google-signup-btn" onClick={handleGoogleSignup}>
            <img src="https://img.icons8.com/?size=512&id=17949&format=png" alt="Google logo" />
            Sign up with Google
          </button>

          {success && <p className="success-message">{success} Redirecting in {countdown}s...</p>}
          {error && <p className="error-message">{error}</p>}
        </div>
      </div>
    </div>
  );
}

export default Signup;
