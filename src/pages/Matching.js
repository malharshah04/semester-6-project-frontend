import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FaUserCircle, FaSearch } from "react-icons/fa";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./Matchmaking.css";

const Matchmaking = () => {
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const [userData, setUserData] = useState(null);
    const [nearbyUsers, setNearbyUsers] = useState([]);
    const [searchArea, setSearchArea] = useState("");
    const [userLocation, setUserLocation] = useState(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const mapRef = useRef(null);
    const [searchSkill, setSearchSkill] = useState(""); 
    useEffect(() => {
        fetchUserDataAndMatches();
    }, []);
const [profileData, setProfileData] = useState(null);
const [profilePicture, setProfilePicture] = useState("default-avatar.png");
    const fetchUserDataAndMatches = async () => {
        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("userData"));
        const email = userData?.email;
    
        if (!token || !email) {
            console.error("No token or email found.");
            navigate("/login");
            return;
        }
    
        console.log("Fetching data for email:", email);
        console.log("API URL:", `https://semester-6-project-backend.onrender.com/api/users/matchmaking/${email}`);
        console.log("Authorization Header:", `Bearer ${token}`);
    
        // 🌍 Fetch user's location first
        let userCoords = null;
    
        if (navigator.geolocation) {
            try {
                userCoords = await new Promise((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            const lat = position.coords.latitude;
                            const lng = position.coords.longitude;
                            console.log("Fetched Location:", lat, lng);
                            resolve({ lat, lng });
                        },
                        (error) => {
                            console.error("Error fetching location:", error);
                            resolve({ lat: 19.076, lng: 72.8777 }); // Default to Mumbai
                        }
                    );
                });
    
                setUserLocation([userCoords.lat, userCoords.lng]); // ✅ Set state correctly
    
                // 🔹 Update backend with location
                await axios.put(
                    `https://semester-6-project-backend.onrender.com/api/users/email/${email}`,
                    { location: userCoords },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
    
            } catch (error) {
                console.error("Error updating location:", error.response?.data || error);
            }
        } else {
            userCoords = { lat: 19.076, lng: 72.8777 };
            setUserLocation([userCoords.lat, userCoords.lng]); // Default if geolocation fails
        }
    
        // 🔹 Now fetch matchmaking data
        try {
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/matchmaking/${email}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
    
            console.log("API Response:", response.data);
            setUserData(response.data.user);
            setNearbyUsers(response.data.nearbyUsers);
        } catch (error) {
            console.error("Error fetching data:", error.response?.data || error);
            navigate("/login");
        } finally {
            setLoading(false);
        }
    };
        
    const handleSearch = async () => {
        console.log("Search Area:", searchArea);
        console.log("Search Skill:", searchSkill);
        
        if (!searchArea.trim() && !searchSkill.trim()) {
            fetchUserDataAndMatches();
            return;
        }
    
        const token = localStorage.getItem("token");
        if (!token) {
            console.error("No token found.");
            navigate("/login");
            return;
        }
    
        try {
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/search?area=${encodeURIComponent(searchArea)}&skill=${encodeURIComponent(searchSkill)}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
    
            console.log("Search API Response:", response.data);
    
            if (response.data && response.data.users) {
                setNearbyUsers(response.data.users);
            } else {
                console.warn("No users found or invalid response format.");
                setNearbyUsers([]);
            }
        } catch (error) {
            console.error("Error fetching users for search query:", error.response?.data || error);
            alert("No users found for this area or skill.");
        }
    };
    
    
    const handleConnect = async (otherUserId) => {
        const token = localStorage.getItem("token");
        const email = JSON.parse(localStorage.getItem("userData"))?.email;

        if (!token || !email) {
            console.error("No token or email found.");
            navigate("/login");
            return;
        }

        try {
            // Use the userId from userData
            const currentUserId = userData.userId;

            if (!currentUserId) {
                console.error("Logged-in user ID not found in userData.");
                return;
            }

            // Send the follow request
            const response = await axios.post(
                `https://semester-6-project-backend.onrender.com/api/users/send-follow-request`,
                {
                    currentUserId,
                    otherUserId,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            console.log("Follow request sent:", response.data);

            // Update the nearbyUsers state to reflect the change
            const updatedNearbyUsers = nearbyUsers.map((user) =>
                user.userId === otherUserId
                    ? {
                          ...user,
                          followRequestsReceived: [...user.followRequestsReceived, currentUserId],
                      }
                    : user
            );
            setNearbyUsers(updatedNearbyUsers);

            // Update the current user's followRequestsSent
            const updatedUserData = {
                ...userData,
                followRequestsSent: [...userData.followRequestsSent, otherUserId],
            };
            setUserData(updatedUserData);

            alert("Follow request sent successfully!");
        } catch (error) {
            console.error("Error sending follow request:", error);
            alert("Failed to send follow request.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/login");
    };

    const userIcon = L.icon({
        iconUrl: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
    });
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
    

    function MyComponent() {
        const map = useMap();
        useEffect(() => {
            if (userLocation) {
                map.flyTo(userLocation, map.getZoom());
            }
        }, [userLocation, map]);
        return null;
    }

    return (
        <div className="matchmaking-container">
            <nav className="navbar">
                <Link to="/user" className="navbar-logo">User Dashboard</Link>
                <div className="nav-links">
                    
                   
                    <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
                    <Link to="/courses" className="nav-item">Courses</Link>
                    <Link to="/createpost" className="nav-item">Create/Manage</Link>
                    <Link to="/alumni" className="nav-item">Alumni</Link>
                    <Link to="/profile" className="nav-item">Profile</Link>
                </div>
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
        {userData?.name} | Logout
    </button>
</div>
            </nav>

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <>
                    {userLocation && (
                        <MapContainer center={userLocation} zoom={13} className="map" ref={mapRef}>
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; OpenStreetMap contributors'
                            />
                            <MyComponent />
                            <Circle center={userLocation} radius={10000} color="blue" fillOpacity={0.1} />

                            <Marker position={userLocation} icon={userIcon}>
                                <Popup className="user-popup">
                                    <h3>Your Location</h3>
                                </Popup>
                            </Marker>

                            {nearbyUsers.map((user) => (
                                <Marker
                                    key={user.email}
                                    position={[user.location.lat, user.location.lng]}
                                    icon={userIcon}
                                >
                                    <Popup className="user-popup">
                                        <h3>{user.name}</h3>
                                        <p><strong>Followers:</strong> {user.followers.length}</p>
                                        <p><strong>Following:</strong> {user.following.length}</p>
                                        <p><strong>Bio:</strong> {user.bio || "No bio provided."}</p>
                                        <p><strong>Skills:</strong> {user.skills.join(", ") || "N/A"}</p>
                                        <p><strong>Area:</strong> {user.area || "Unknown"}</p>
                                        <button
                                            className="connect-button"
                                            onClick={() => handleConnect(user.userId)}
                                        >
                                            Connect
                                        </button>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    )}
                    <div className="search-area-container">
    <input
        type="text"
        placeholder="Search by area..."
        value={searchArea}
        onChange={(e) => setSearchArea(e.target.value)}
        className="search-input"
    />
    <input
        type="text"
        placeholder="Search by skill..."
        value={searchSkill}
        onChange={(e) => setSearchSkill(e.target.value)}
        className="search-input"
    />
    <button className="search-btn" onClick={handleSearch}><FaSearch /></button>
</div>

                </>
            )}
        </div>
    );
};

export default Matchmaking;
