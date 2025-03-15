import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import axios from 'axios';
import './User.css';

function User() {
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState('User');
  const [error, setError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activePage, setActivePage] = useState("/profile"); // Default to Profile

  const dropdownRef = useRef(null);

  // Memoize iframe sources to prevent unnecessary reloads
  const iframeSources = useMemo(() => ({
    chatrooms: "/chatrooms",
    profile: "/profile",
    courses: "/courses"
  }), []);

  // Fetch user data only once when component mounts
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

    fetchUserData();
  }, [navigate]);

  // Handle navigation updates (Fixes chatroom issue)
  const handleNavClick = useCallback((page) => {
    if (activePage !== page) {
      setActivePage(page);
      navigate(page); // Ensure it updates the URL
    }
  }, [navigate, activePage]);

  // Close dropdown when clicking outside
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

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    navigate("/login"); // Redirect to login page
  };

  return (
    <div className="user-dashboard">
      <nav className="navbar">
        <Link to="/user" className="navbar-logo">User Dashboard</Link>

        <div className="nav-links">
          <span className={`nav-item ${activePage === "/profile" ? "active" : ""}`} onClick={() => handleNavClick("/profile")}>
            Profile
          </span>
          <span className={`nav-item ${activePage === "/chatrooms" ? "active" : ""}`} onClick={() => handleNavClick("/chatrooms")}>
            Chatrooms
          </span>
          <span className={`nav-item ${activePage === "/courses" ? "active" : ""}`} onClick={() => handleNavClick("/courses")}>
            Courses
          </span>
          <span className={`nav-item ${activePage === "/matching" ? "active" : ""}`} onClick={() => handleNavClick("/matching")}>
            Matchmaking
          </span>
        </div>

        {/* Profile Dropdown */}
        <div className="profile-section" onClick={() => setDropdownOpen(!dropdownOpen)} ref={dropdownRef}>
          <FaUserCircle className="user-icon" />
          <span className="user-name">{userName}</span>

          {dropdownOpen && (
            <div className="dropdown-menu">
              <button onClick={handleLogout} className="dropdown-item logout-btn">Logout</button>
            </div>
          )}
        </div>
      </nav>

      {/* Dashboard Content - Conditional Iframes (Only 3) */}
      <div className="iframe-container">
        {activePage === "/chatrooms" && <iframe src={iframeSources.chatrooms} className="chatrooms-iframe" title="Chatrooms"></iframe>}
        
        <div className="right-side">
          {activePage === "/profile" && <iframe src={iframeSources.profile} className="profile-iframe" title="Profile"></iframe>}
          {activePage === "/courses" && <iframe src={iframeSources.courses} className="courses-iframe" title="Courses"></iframe>}
        </div>
      </div>
    </div>
  );
}

export default User;
