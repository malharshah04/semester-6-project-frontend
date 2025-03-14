import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaCheckCircle } from 'react-icons/fa';
import './Home.css';

function Home() {
  useEffect(() => {
    axios.get('https://semester-6-project-backend.onrender.com/')
      .then(response => {
        console.log(response.data);
      })
      .catch(error => {
        console.error("There was an error!", error);
      });
  }, []);

  return (
    <div className="home-container">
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

      <HomeContent />

      <footer className="footer-section">
        <p>&copy; {new Date().getFullYear()} Skillex. All rights reserved.</p>
      </footer>
    </div>
  );
}

function HomeContent() {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="hero-section"
      >
        <h1 className="hero-title">Welcome to Skillex!</h1>
        <p className="hero-subtitle">
          A platform to exchange and learn skills effortlessly. Connect, share, and grow your expertise in a thriving community dedicated to skill development and collaboration.
        </p>
        <div className="hero-images-container">
          <img src="/image1.jpg" alt="1" className="hero-image" />
          <img src="/image2.jpg" alt="2" className="hero-image" />
          <img src="/image3.jpg" alt="3" className="hero-image" />
          <img src="/image4.jpg" alt="4" className="hero-image" />
        </div>
      </motion.div>

      <div className="features-section">
        <h2 className="section-title">Key Features of Skillex</h2>
        <div className="feature-cards">
          <div className="feature-card">
            <FaCheckCircle className="feature-icon" />
            <h3>Skill Exchange Platform</h3>
            <p>Connect with users to share and learn new skills directly.</p>
          </div>
          <div className="feature-card">
            <FaCheckCircle className="feature-icon" />
            <h3>Access Premium Tutorials</h3>
            <p>Get access to premium tutorials from verified tutors.</p>
          </div>
          <div className="feature-card">
            <FaCheckCircle className="feature-icon" />
            <h3>Interactive Chatrooms</h3>
            <p>Join chatrooms and engage in skill discussions with others.</p>
          </div>
          <div className="feature-card">
            <FaCheckCircle className="feature-icon" />
            <h3>Verified Tutors and Skill Bartering</h3>
            <p>Find trusted tutors and barter skills for mutual growth.</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
