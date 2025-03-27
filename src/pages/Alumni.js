import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";
import './User.css';

const Alumni = () => {
    const [alumniData, setAlumniData] = useState([]);
    const [userName, setUserName] = useState("User");
    const [profilePicture, setProfilePicture] = useState("default-avatar.png");
    const token = localStorage.getItem("token");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserData = async () => {
            const userData = JSON.parse(localStorage.getItem("userData"));
            const email = userData ? userData.email : null;

            if (!token || !email) {
                console.error("No token or email found");
                return;
            }

            try {
                // Fetch user details by email
                const userResponse = await axios.get(
                    `https://semester-6-project-backend.onrender.com/api/users/email/${email}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                if (userResponse.data) {
                    setUserName(userResponse.data.name || "User");
                }

                // Fetch profile image
                const userId = userResponse.data?._id || localStorage.getItem("currentUserId");
                if (userId) {
                    const profileResponse = await axios.get(
                        `https://semester-6-project-backend.onrender.com/api/users/profileImage/${userId}`,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    if (profileResponse.data?.profilePicture) {
                        setProfilePicture(profileResponse.data.profilePicture);
                    }
                }
            } catch (error) {
                console.error("Error fetching user data:", error);
            }
        };

        const fetchAlumni = async () => {
            try {
                const response = await axios.get(
                    "https://semester-6-project-backend.onrender.com/api/alumni", 
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                setAlumniData(response.data.alumni || []);
            } catch (error) {
                console.error("Error fetching alumni:", error);
            }
        };

        fetchUserData();
        fetchAlumni();
    }, [token, navigate]);

    // Calculate average latitude & longitude for map centering
    const avgLat = alumniData.length
        ? alumniData.reduce((sum, a) => sum + parseFloat(a.latitude || 0), 0) / alumniData.length
        : 19.076; // Default: Mumbai

    const avgLng = alumniData.length
        ? alumniData.reduce((sum, a) => sum + parseFloat(a.longitude || 0), 0) / alumniData.length
        : 72.8777; // Default: Mumbai

    const alumniIcon = L.icon({
        iconUrl: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
    });

    return (
        <div className="user-dashboard">
            <nav className="navbar">
                <Link to="/user" className="navbar-logo">
                    User Dashboard
                </Link>

                <div className="nav-links">
                    
                    <span className="nav-item" onClick={() => navigate("/chatrooms")}>
                        Chatrooms
                    </span>
                    <span className="nav-item" onClick={() => navigate("/courses")}>
                        Courses
                    </span>
                   
                    <span className="nav-item" onClick={() => navigate("/createpost")}>
                        Create/Manage
                    </span>
                 <span className="nav-item" onClick={() => navigate("/matching")}>
                        Matchmaking
                    </span>
                    <span className="nav-item" onClick={() => navigate("/profile")}>
                        Profile
                    </span>
                    </div>

                <div className="profile-section navbar-link">
                    <img 
                        src={profilePicture} 
                        alt="Profile" 
                        className="navbar-profile-pic" 
                        onError={(e) => {
                            e.target.src = "default-avatar.png";
                        }}
                    />
                    <button 
                        className="navbar-link logout-button" 
                        onClick={() => {
                            localStorage.removeItem('userData');
                            localStorage.removeItem('token');
                            navigate('/login');
                        }}
                    >
                        {userName} | Logout
                    </button>
                </div>
            </nav>
            
            <div style={{ height: "100vh", width: "100%" }}>
                <MapContainer 
                    center={[avgLat, avgLng]} 
                    zoom={10} 
                    style={{ height: "100%", width: "100%" }}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    {alumniData.map((alumnus, index) => {
                        const lat = parseFloat(alumnus.latitude);
                        const lng = parseFloat(alumnus.longitude);

                        if (isNaN(lat) || isNaN(lng)) {
                            console.error(`Invalid coordinates for ${alumnus.name}:`, alumnus.latitude, alumnus.longitude);
                            return null;
                        }

                        return (
                            <Marker key={index} position={[lat, lng]} icon={alumniIcon}>
                                <Popup>
                                    <strong>{alumnus.name}</strong><br />
                                    <span>College: {alumnus.college}</span><br />
                                    <span>Email: {alumnus.email}</span><br />
                                    <span>Phone: {alumnus.phone}</span>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MapContainer>
            </div>
        </div>
    );
};

export default Alumni;