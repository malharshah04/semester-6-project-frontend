import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaUsers, FaBook, FaComments, FaHandshake, FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';
import './Home.css';

function Home() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    axios.get('https://semester-6-project-backend.onrender.com/')
      .then(response => {
        console.log(response.data);
      })
      .catch(error => {
        console.error("There was an error!", error);
      });

    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="home-container">
  <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
    <div className="navbar-left">
      {/* ✅ Add Brand Image */}
      <Link to="/loading">
        <img src="/brand.png" alt="Brand Logo" className="brand-logo" />
      </Link>
    </div>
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
        <div className="footer-content">
          <div className="footer-links">
            <Link to="/about" className="footer-link">About Us</Link>
            <Link to="/privacy" className="footer-link">Privacy Policy</Link>
            <Link to="/terms" className="footer-link">Terms of Service</Link>
            <Link to="/contact" className="footer-link">Contact Us</Link>
          </div>
          <div className="social-icons">
            <a href="https://facebook.com" className="social-icon"><FaFacebook /></a>
            <a href="https://twitter.com" className="social-icon"><FaTwitter /></a>
            <a href="https://instagram.com" className="social-icon"><FaInstagram /></a>
            <a href="https://linkedin.com" className="social-icon"><FaLinkedin /></a>
          </div>
          <p>&copy; {new Date().getFullYear()} Skillex. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function HomeContent() {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.6
      }
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="hero-section"
      >
        <motion.h1 
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="hero-title"
        >
          Unlock Your Full Potential with Skillex
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="hero-subtitle"
        >
          Connect, learn, and grow in a vibrant community dedicated to skill development and collaboration. Join thousands of learners transforming their lives through shared knowledge.
        </motion.p>
        
        <motion.a 
          href="/signup"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="hero-cta"
        >
          Get Started
        </motion.a>
        
        <div className="hero-images-container">
          {[1, 2, 3, 4].map((num, index) => (
            <motion.img 
              key={num}
              src={`/image${num}.jpg`} 
              alt={`Skill sharing ${num}`} 
              className="hero-image"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.8 + (index * 0.15) }}
            />
          ))}
        </div>
      </motion.div>

      <motion.div 
        className="features-section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={containerVariants}
      >
        <motion.h2 
          className="section-title"
          variants={itemVariants}
        >
          Why Choose Skillex?
        </motion.h2>
        
        <div className="feature-cards">
          <motion.div className="feature-card" variants={itemVariants}>
            <FaUsers className="feature-icon" />
            <h3>Skill Exchange Platform</h3>
            <p>Connect with like-minded individuals to share knowledge and learn new skills in a collaborative environment.</p>
          </motion.div>
          
          <motion.div className="feature-card" variants={itemVariants}>
            <FaBook className="feature-icon" />
            <h3>Premium Tutorials</h3>
            <p>Access high-quality tutorials from industry experts and verified tutors in your field of interest.</p>
          </motion.div>
          
          <motion.div className="feature-card" variants={itemVariants}>
            <FaComments className="feature-icon" />
            <h3>Interactive Chatrooms</h3>
            <p>Join topic-specific chatrooms to discuss, share insights, and solve problems with the community.</p>
          </motion.div>
          
          <motion.div className="feature-card" variants={itemVariants}>
            <FaHandshake className="feature-icon" />
            <h3>Skill Bartering</h3>
            <p>Exchange your expertise for lessons in skills you want to develop, creating mutual growth opportunities.</p>
          </motion.div>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="stats-container"
        >
        </motion.div>
      </motion.div>
    </>
  );
}

export default Home;