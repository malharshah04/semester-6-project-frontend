import React from 'react';
import { motion } from 'framer-motion';
import { FaHandshake } from 'react-icons/fa';
import './Matchmaking.css'; // Optional: Add styling for the Matchmaking page

const Matchmaking = () => {
  return (
    <div className="matchmaking-container">
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="matchmaking-content"
      >
        <h1 className="matchmaking-title">Matchmaking</h1>
        <p className="matchmaking-subtitle">
          Find the perfect skill exchange partner! Our matchmaking system connects you with users who complement your skills and learning goals.
        </p>
        <div className="matchmaking-features">
          <div className="matchmaking-feature">
            <FaHandshake className="feature-icon" />
            <h3>Smart Matching</h3>
            <p>Get paired with users based on your skill preferences and goals.</p>
          </div>
          <div className="matchmaking-feature">
            <FaHandshake className="feature-icon" />
            <h3>Real-Time Chat</h3>
            <p>Communicate with your match in real-time to plan your skill exchange.</p>
          </div>
          <div className="matchmaking-feature">
            <FaHandshake className="feature-icon" />
            <h3>Feedback System</h3>
            <p>Rate and review your matches to help improve the community.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Matchmaking;