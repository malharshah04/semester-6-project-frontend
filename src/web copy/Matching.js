import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaUserCircle } from "react-icons/fa";
import axios from "axios";
import "./Matchmaking.css";

const Matchmaking = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [error, setError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // ✅ Extract email from localStorage
  const getEmailFromLocalStorage = () => {
    try {
      const storedData = JSON.parse(localStorage.getItem("userData"));
      return storedData?.email || null;
    } catch (error) {
      console.error("❌ Error parsing userData from localStorage:", error);
      return null;
    }
  };

  // ✅ Fetch user details and nearby users
  const fetchUserDataAndMatches = async () => {
    const token = localStorage.getItem("token");
    const email = getEmailFromLocalStorage();

    if (!token || !email) {
      console.error("❌ No token or email found in localStorage.");
      setError("Authentication error. Please log in.");
      navigate("/login");
      return;
    }

    try {
      console.log(`🔄 Fetching user details for: ${email}`);
      const response = await axios.get(
        `https://semester-6-project-backend.onrender.com/api/users/matchmaking/${email}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("✅ User & Nearby Users Data:", response.data);
      setUserData(response.data.user); // Current user details
      setNearbyUsers(response.data.nearbyUsers); // Nearby users with distance
      setError(null);
    } catch (error) {
      console.error("❌ Error fetching data:", error);
      setError("Failed to fetch user and matchmaking data. Please log in again.");
      if (error.response?.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/login");
      }
    }
  };

  // 🔄 Fetch data on mount
  useEffect(() => {
    fetchUserDataAndMatches();
  }, []);

  // 🔄 Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // ✅ Handle logout
  const handleLogout = () => {
    console.log("🚪 Logging out...");
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    navigate("/login");
  };

  return (
    <div className="matchmaking-container">
      <nav className="navbar">
        <Link to="/user" className="navbar-logo">User Dashboard</Link>
        <div className="nav-links">
          <Link to="/profile" className="nav-item">Profile</Link>
          <Link to="/activity" className="nav-item">Activity</Link>
          <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
          <Link to="/courses" className="nav-item">Courses</Link>
        </div>
        <div className="profile-section" onClick={() => setDropdownOpen(!dropdownOpen)} ref={dropdownRef}>
          <FaUserCircle className="user-icon" />
          <span className="user-name">{userData?.name || "User"}</span>
          <div className={`dropdown-menu ${dropdownOpen ? "active" : ""}`}>
            <button onClick={handleLogout} className="dropdown-item logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="matchmaking-content">
        <h1 className="matchmaking-title">Matchmaking</h1>
        <p className="matchmaking-subtitle">Find the perfect skill exchange partner!</p>

        <h2>Nearby Users (Within 10 km)</h2>
        {error && <p className="error-message">{error}</p>}
        {nearbyUsers.length > 0 ? (
          <table className="nearby-users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Distance (km)</th>
                <th>Skill</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {nearbyUsers.map((user) => (
                <tr key={user.email}>
                  <td>{user.name}</td>
                  <td>{user.distance.toFixed(2)} km</td>
                  <td>{user.skill || "N/A"}</td>
                  <td>
                    <button className="chat-button">Chat</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No nearby users found.</p>
        )}
      </motion.div>
    </div>
  );
};

export default Matchmaking;
