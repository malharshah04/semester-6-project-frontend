import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import axios from 'axios';
import './Courses.css'; // Using the correct CSS file

function Courses() {
  const isInIframe = window.self !== window.top;
  const navigate = useNavigate();
  const [userName, setUserName] = useState('User'); // Default username
  const [error, setError] = useState(null); // State to handle error messages
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // Function to fetch user data
  const fetchUserData = async () => {
    const token = localStorage.getItem("token");
    const userData = JSON.parse(localStorage.getItem("userData"));
    const email = userData ? userData.email : null; // Get stored email
  
    if (!token || !email) {
      console.error("No token or email found.");
      setError("No token or user data found. Please log in.");
      return;
    }
  
    try {
      const response = await axios.get(`https://semester-6-project-backend.onrender.com/api/users/email/${email}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
  
      console.log("User data:", response.data); // Debugging
      setUserName(response.data.name); // Update UI
      setError(null); // Reset errors
    } catch (error) {
      console.error("Error fetching user:", error);
      setError("Failed to fetch user data. Please log in again.");
  
      // Handle invalid/expired token
      if (error.response && error.response.status === 403) {
        console.error("Token invalid or expired. Redirecting to login.");
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/login");
      }
    }
  };
  
  // Call on component mount
  useEffect(() => {
    fetchUserData();
  }, []);
  
  // Function to handle logout
  const handleLogout = () => {
    console.log("🚪 Logging out...");
    
    localStorage.removeItem("token");  // Remove token
    localStorage.removeItem("userData"); // Remove userData
  
    navigate("/login");  // Redirect to login page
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
    <div className="courses-dashboard">
      {/* Navbar */}
      {!isInIframe && <nav className="navbar">Courses Navbar
        <Link to="/user" className="navbar-logo">User Dashboard</Link>

        <div className="nav-links">
          <Link to="/profile" className="nav-item">Profile</Link>
          
          <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
           <Link to="/matching" className='nav-item'>Matchmaking</Link>
        </div>

        {/* User Profile Section */}
        <div
          className="profile-section"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          ref={dropdownRef}
        >
          <FaUserCircle className="user-icon" />
          <span className="user-name">{userName}</span>

          {/* Dropdown */}
          <div className={`dropdown-menu ${dropdownOpen ? 'active' : ''}`}>
            <button onClick={handleLogout} className="dropdown-item logout-btn">Logout</button>
          </div>
        </div>
        </nav>}

      {/* Main Content */}
      <div className="dashboard-content">
        <h1>Courses</h1>
        <p>Explore various courses and learning materials.</p>
        
        {/* Display error if any */}
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}

export default Courses;
