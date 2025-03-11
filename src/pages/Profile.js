import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import axios from 'axios';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('User');
  const [error, setError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("userData"));
      const email = userData ? userData.email : null;

      if (!token || !email) {
        console.error("No token or email found.");
        setError("No token or user data found. Please log in.");
        return;
      }

      try {
        const response = await axios.get(`https://semester-6-project-backend.onrender.com/api/users/email/${email}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUserName(response.data.name);
        setError(null);
      } catch (error) {
        console.error("Error fetching user:", error);
        setError("Failed to fetch user data. Please log in again.");
        if (error.response && error.response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("userData");
          navigate("/login");
        }
      }
    };
    fetchUserData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    navigate("/login");
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="user-dashboard">
      <nav className="navbar">
        <Link to="/user" className="navbar-logo">User Dashboard</Link>

        <div className="nav-links">
          <Link to="/activity" className="nav-item">Activity</Link>
          <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
          <Link to="/courses" className="nav-item">Courses</Link>
           <Link to="/matching" className='nav-item'>Matchmaking</Link>
        </div>

        <div className="profile-section" onClick={() => setDropdownOpen(!dropdownOpen)} ref={dropdownRef}>
          <FaUserCircle className="user-icon" />
          <span className="user-name">{userName}</span>
          <div className={`dropdown-menu ${dropdownOpen ? 'active' : ''}`}>
            <button onClick={handleLogout} className="dropdown-item logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-content">
        <h1>Profile</h1>
        <p>View and edit your profile details here.</p>
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}

export default Profile;
