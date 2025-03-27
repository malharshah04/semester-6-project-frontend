import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import axios from "axios";
import "./User.css"; // Import CSS for styling

function Courses() {
  const isInIframe = window.self !== window.top;
  const navigate = useNavigate();
  const [userName, setUserName] = useState("User");
  const [error, setError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [videos, setVideos] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);
  const dropdownRef = useRef(null);
  const videoRef = useRef(null);
  const [profileData, setProfileData] = useState(null);
  const [profilePicture, setProfilePicture] = useState("default-avatar.png");   
  // Scroll to iframe when a video is selected
  useEffect(() => {
    if (selectedVideo && videoRef.current) {
      videoRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedVideo]);
  // Fetch User Data
  const fetchUserData = async () => {
    const token = localStorage.getItem("token");
    const userData = JSON.parse(localStorage.getItem("userData"));
    const email = userData ? userData.email : null;

    if (!token || !email) {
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
      setError("Failed to fetch user data. Please log in again.");
      if (error.response && error.response.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/login");
      }
    }
  };

  // Fetch Video Courses
  const fetchVideos = async () => {
    try {
      console.log("📡 Fetching videos from server...");
      const response = await axios.get("https://semester-6-project-backend.onrender.com/api/videos");

      if (response.data.success) {
        setVideos(response.data.videos);
      } else {
        setError("No videos available.");
      }
    } catch (error) {
      setError("Failed to load videos.");
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchVideos();
  }, []);

  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    navigate("/login");
  };

  // Close Dropdown on Outside Click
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
  const fetchUserProfileImage = async () => {
    console.log("🚀 Fetching user profile image...");

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("currentUserId");  // Get userId from localStorage

    if (!token || !userId) {
        console.error("❌ No token or userId found.");
        return;
    }

    console.log(`📩 Fetching image for userId: ${userId}`);  // ✅ Debugging

    try {
        const response = await axios.get(
            `https://semester-6-project-backend.onrender.com/api/users/profileImage/${userId}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data && response.data.profilePicture) {
            console.log("✅ Profile Image:", response.data.profilePicture);
            setProfilePicture(response.data.profilePicture);
        } else {
            console.warn("⚠️ No profile image found, using default.");
            setProfilePicture("default-avatar.png");
        }
    } catch (error) {
        console.error(`❌ Error fetching profile image for userId ${userId}:`, error);
        setProfilePicture("default-avatar.png"); // Fallback image
    }
};


useEffect(() => {
    fetchUserProfileImage();
}, []);
  return (
    <div className="courses-dashboard">
      {/* Navbar */}
      {!isInIframe && (
        <nav className="navbar">
          <Link to="/user" className="navbar-logo">User Dashboard</Link>

          <div className="nav-links">
            
          <Link to="/alumni" className="nav-item">Alumni</Link>
           
            <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
           
            <Link to="/createpost" className="nav-item">Create/Manage</Link>
            <Link to="/matching" className="nav-item">Matchmaking</Link> 
            <Link to="/profile" className="nav-item">Profile</Link>
          </div>

          {/* User Profile Section */}
          <div className="profile-section navbar-link">
    <img 
        src={profilePicture} 
        alt="Profile" 
        className="navbar-profile-pic" 
    />
    <button 
        className="navbar-link logout-button" 
        onClick={() => {
            localStorage.removeItem('userData');
            navigate('/login');
        }}
    >
        {userName} | Logout
    </button>
</div>
        </nav>
      )}

      {/* Main Content */}
      <div className="dashboard-content">
        {error && <p className="error-message">{error}</p>}

        {/* Display Videos by Skill */}
        {Object.keys(videos).map((skill, skillIndex) => (
          <React.Fragment key={skillIndex}>
            <div className="skill-section">
              {/* Skill Title - Ensures new line for each skill */}
              <h2 className="skill-title">{skill}</h2>

              {/* Horizontal Scrollable Video Row */}
              <div className="video-row">
                {videos[skill].map((video, index) => (
                  <div key={index} className="video-card" onClick={() => setSelectedVideo(video.url)}>
                    <img
                      src={video.thumbnail || "https://t4.ftcdn.net/jpg/05/18/69/85/360_F_518698520_Xk9tIwoYpyX6kkVsF6GpQ1z7sKXO8YRz.jpg"}
                      alt={video.name}
                      className="video-thumbnail"
                    />
                    <h3>{video.name}</h3>
                  </div>
                ))}
              </div>
            </div>

            {/* Add a line break after each skill section */}
            {skillIndex < Object.keys(videos).length - 1 && <br />}
          </React.Fragment>
        ))}

        {/* Video Popup */}
        {selectedVideo && (
          <div className="video-popup">
            <div className="video-popup-content" ref={videoRef}>
              <span className="close-btn" onClick={() => setSelectedVideo(null)}>&times;</span>
              <iframe
  src={selectedVideo}
  title="Video Player"
  frameBorder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  allowFullScreen
></iframe>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Courses;