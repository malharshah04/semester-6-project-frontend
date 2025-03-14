import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import './Mentor.css';

function Mentor() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('userData'); // Remove user session
    navigate('/login'); // Redirect to login page
  };

  return (
    <div className="mentor-dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-items">
          <h2>Tutor Dashboard</h2>
        </div>
        <div className="profile-section">
          <FaUserCircle className="profile-icon" />
          <span className="mentor-name">Mentor</span>
          <button onClick={handleLogout} className="logout-button">Logout</button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="dashboard-content">
        <h1>Welcome to the Mentor Dashboard!</h1>
        <p>Manage your sessions, interact with students, and track progress.</p>
      </div>
    </div>
  );
}

export default Mentor;
