import React from 'react';
import { Link } from 'react-router-dom';
import './Features.css';

function Features() {
  return (
    
    <div className="features-container">
      {/* Navbar from About.js */}
      <nav className="navbar about-navbar">
         <Link to="/loading">
                <img src="/brand.png" alt="Brand Logo" className="brand-logo" />
              </Link>
        <div className="navbar-items">
          <Link to="/" className="navbar-link">Home</Link>
          <Link to="/about" className="navbar-link">About</Link>
          <Link to="/features" className="navbar-link active">Features</Link>
        </div>
        <div className="auth-buttons">
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/signup" className="signup-btn">Sign Up</Link>
        </div>
      </nav>

      <h1 className="features-title">App Features</h1>

      <section className="feature-section">
        <h2>User-Friendly Interface</h2>
        <p>
          Our app provides a seamless and intuitive user interface that ensures a smooth user experience.
        </p>
      </section>

      <section className="feature-section">
        <h2>Secure Data Handling</h2>
        <p>
          We prioritize your data security by implementing state-of-the-art encryption methods.
        </p>
      </section>

      <section className="feature-section">
        <h2>Real-Time Notifications</h2>
        <p>
          Stay updated with instant notifications for important events and updates.
        </p>
      </section>

      <section className="feature-section">
        <h2>Cross-Platform Availability</h2>
        <p>
          Access the app on multiple devices, including mobile, tablet, and desktop.
        </p>
      </section>

      <section className="feature-section">
        <h2>Customization Options</h2>
        <p>
          Personalize your app experience by customizing themes, settings, and preferences.
        </p>
      </section>

      <section className="feature-section">
        <h2>AI-Powered Assistance</h2>
        <p>
          Get assistance with AI-powered suggestions and recommendations tailored to your needs.
        </p>
      </section>

      <section className="feature-section">
        <h2>Offline Access</h2>
        <p>
          Use the app even without an internet connection by enabling offline mode.
        </p>
      </section>

      <section className="feature-section">
        <h2>Analytics and Reports</h2>
        <p>
          Gain insights from detailed analytics and reports available at your fingertips.
        </p>
      </section>

      <section className="feature-section">
        <h2>Integration Capabilities</h2>
        <p>
          Connect the app with third-party tools and services for enhanced productivity.
        </p>
      </section>

      <p className="footer-message">Explore the features to maximize your app experience!</p>
    </div>
  );
}

export default Features;
