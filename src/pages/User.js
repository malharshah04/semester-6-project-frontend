import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import axios from 'axios';
import './User.css';

function User() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('User');
  const [error, setError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Function to fetch user data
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

      console.log("User data:", response.data);
      setUserName(response.data.name);
      setError(null);
    } catch (error) {
      console.error("Error fetching user:", error);
      setError("Failed to fetch user data. Please log in again.");
      
      if (error.response && error.response.status === 403) {
        console.error("Token invalid or expired. Redirecting to login.");
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/login");
      }
    }
  };

  // Function to update user location
  const updateUserLocation = async () => {
    if (!navigator.geolocation) {
      console.error("❌ Geolocation not supported.");
      return;
    }
  
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const userData = JSON.parse(localStorage.getItem("userData"));
  
        if (!userData || !userData.email) {
          console.error("❌ No user email found.");
          return;
        }
  
        const requestData = {
          email: userData.email, // ✅ Sending email instead of uid
          latitude: String(latitude),
          longitude: String(longitude),
        };
  
        console.log("🚀 Sending request:", requestData);
  
        try {
          const response = await axios.put("https://semester-6-project-backend.onrender.com/api/users/location", requestData, {
            headers: { "Content-Type": "application/json" },
          });
  
          console.log("✅ Response:", response.data);
        } catch (error) {
          console.error("❌ Error updating location:", error.response?.data || error.message);
        }
      },
      (error) => {
        console.error("❌ Geolocation error:", error.message);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };
  
  
  
  

  // Fetch user data and update location on component mount
  useEffect(() => {
    fetchUserData();
    updateUserLocation();
  }, []);
  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    window.location.href = "/login"; // Redirect to login page
  };
  
  // Handle clicks outside to close dropdown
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
          <Link to="/profile" className="nav-item">Profile</Link>
          <Link to="/activity" className="nav-item">Activity</Link>
          <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
          <Link to="/courses" className="nav-item">Courses</Link>
          <Link to="/matching" className='nav-item'>Matchmaking</Link>
        </div>

        <div
          className="profile-section"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          ref={dropdownRef}
        >
          <FaUserCircle className="user-icon" />
          <span className="user-name">{userName}</span>

          <div className={`dropdown-menu ${dropdownOpen ? 'active' : ''}`}>
            <button onClick={handleLogout} className="dropdown-item logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-content">
        <h1>Welcome, {userName}!</h1>
        <p>Manage your profile, check activity, chat, or create new content.</p>
        
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}

export default User;
