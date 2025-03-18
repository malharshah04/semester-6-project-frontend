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

    useEffect(() => {
        fetchUserDataAndMatches();
    }, []);

    const fetchUserDataAndMatches = async () => {
        const token = localStorage.getItem("token");
        const email = JSON.parse(localStorage.getItem("userData"))?.email;
    
        if (!token || !email) {
            console.error("No token or email found.");
            navigate("/login");
            return;
        }
    
        try {
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/matchmaking/${email}`, // ✅ Removed incorrect backtick
                { headers: { Authorization: `Bearer ${token}` } }
            );
    
            console.log("User Data:", response.data.user); // Debug user data
            console.log("Nearby Users:", response.data.nearbyUsers); // Debug nearby users
    
            setUserData(response.data.user);
            setNearbyUsers(response.data.nearbyUsers);
    
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    async (position) => {
                        const lat = position.coords.latitude;
                        const lng = position.coords.longitude;
    
                        setUserLocation([lat, lng]);
    
                        try {
                            const locationUpdate = await axios.put(
                                `https://semester-6-project-backend.onrender.com/api/users/email/${email}`,
                                { location: { lat, lng } },
                                { headers: { Authorization: `Bearer ${token}` } } // ✅ Correct placement of headers
                            );
                            console.log("Location updated:", locationUpdate.data);
                        } catch (error) {
                            console.error("Error updating location:", error);
                        }
    
                        if (mapRef.current) {
                            mapRef.current.flyTo([lat, lng], mapRef.current.getZoom());
                        }
                    },
                    (error) => {
                        console.error("Error fetching location:", error);
                        setUserLocation([19.076, 72.8777]); // Default to Mumbai
                    }
                );
            } else {
                setUserLocation([19.076, 72.8777]); // Default to Mumbai
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            navigate("/login");
        } finally {
            setLoading(false);
        }
    };
    

    const handleSearch = async () => {
        console.log("Search Area:", searchArea); // Debug search input
        if (!searchArea.trim()) {
            fetchUserDataAndMatches(); // Reset to original nearby users if search is empty
            return;
        }

        try {
            const response = await axios.get(
                `/api/users/search-area-api/${searchArea}`
            );
            console.log("Search API Response:", response.data); // Debug API response

            if (response.data && response.data.users) {
                setNearbyUsers(response.data.users);
            } else {
                console.warn("No users found or invalid response format.");
                setNearbyUsers([]);
            }
        } catch (error) {
            console.error("Error fetching users for area:", error);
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
                    <Link to="/profile" className="nav-item">Profile</Link>
                   
                    <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
                    <Link to="/courses" className="nav-item">Courses</Link>
                    <Link to="/createpost" className="nav-item">Create/Manage</Link>
                </div>
                <div className="profile-section navbar-link">
                    <FaUserCircle className="profile-icon" />
                   
                    <button className="navbar-link logout-button" onClick={() => {
                                localStorage.removeItem('userData');
                                navigate('/login');
                              }}> {userData?.name} | Logout</button>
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
                        <button className="search-btn" onClick={handleSearch}><FaSearch /></button>
                    </div>
                </>
            )}
        </div>
    );
};

export default Matchmaking;
