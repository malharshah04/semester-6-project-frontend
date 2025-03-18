import React from 'react';
import { Link } from 'react-router-dom';
import './About.css';

function About() {
  return (
    <div className="about-page">
      <nav className="navbar about-navbar">
      <Link to="/loading">
                  <img src="/brand.png" alt="Brand Logo" className="brand-logo" />
                </Link> 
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

      <h1 className="about-title">About Us</h1>
      <div className="about-content">
        <p>
          Welcome to our platform! We are dedicated to providing the best solutions for all your needs.
          Our mission is to create an engaging and efficient user experience that brings value to our customers.
          With a team of highly skilled professionals, we strive for innovation and excellence.
        </p>
        <p>
          Our journey started with a vision to revolutionize the digital landscape.
          From humble beginnings, we have grown to become a trusted name in the industry.
          Our focus has always been on delivering high-quality products and services that exceed expectations.
        </p>

        <h2>Our Core Values:</h2>
        <ul>
          <li>Customer-Centric Approach</li>
          <li>Innovation and Creativity</li>
          <li>Integrity and Transparency</li>
          <li>Continuous Learning</li>
          <li>Commitment to Excellence</li>
        </ul>

        <h2>Our Services:</h2>
        <ul>
          <li>Software Development</li>
          <li>Mobile and Web Application Design</li>
          <li>Data Analytics and Business Intelligence</li>
          <li>Cloud Integration Solutions</li>
          <li>Custom IT Solutions for Enterprises</li>
        </ul>

        <p>
          Our team comprises industry experts with years of experience across various domains.
          We believe in collaboration and communication to bring your ideas to life.
        </p>

        <h2>Contact Information:</h2>
        <ul>
          <li>Email: sbmp@Skillex.com</li>
          <li>Phone: +123 456 7890</li>
          <li>Address: SBMP</li>
        </ul>

        <h2>Follow Us:</h2>
        <ul>
          <li>Twitter: @Skillex</li>
          <li>LinkedIn: @Skillex</li>
          <li>Facebook: @Skillex</li>
        </ul>
      </div>
    </div>
  );
}

export default About;
