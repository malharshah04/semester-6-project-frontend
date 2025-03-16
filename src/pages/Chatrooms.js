import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import axios from "axios";
import "./Chatrooms.css";

function Chatrooms() {
    const isInIframe = window.self !== window.top;
    const navigate = useNavigate();
    const location = useLocation();
    const [userName, setUserName] = useState("User");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [followers, setFollowers] = useState([]);
    const [selectedFollower, setSelectedFollower] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [currentUserId, setCurrentUserId] = useState(null);
    const [selectedFollowerId, setSelectedFollowerId] = useState(null);
    const messagesEndRef = useRef(null);

    /** 📩 Fetch user data and user ID */
    const fetchUserData = async () => {
        console.log("🚀 Fetching user data...");

        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("userData"));
        const email = userData?.email;

        if (!token || !email) {
            console.error("❌ No token or email found.");
            navigate("/login");
            return;
        }

        try {
            console.log(`🌍 Sending request to API: https://semester-6-project-backend.onrender.com/api/users/email/${email}`);
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/email/${email}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            console.log("✅ API Response:", response.data);

            const name = response.data.name;
            if (!name) {
                console.error("❌ Name is missing in API response!");
                return;
            }

            setUserName(name);
            console.log("👤 Username Set:", name);
        } catch (error) {
            console.error("❌ Error fetching user:", error);
            navigate("/login");
        }
    };

    /** 📩 Fetch user ID from a separate API endpoint */
    const fetchUserId = async () => {
        console.log("🚀 Fetching user ID...");

        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("userData"));
        const email = userData?.email;

        if (!token || !email) {
            console.error("❌ No token or email found.");
            return;
        }

        try {
            console.log(`🌍 Sending request to API: https://semester-6-project-backend.onrender.com/api/users/userId/${email}`);
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/userId/${email}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            console.log("✅ API Response:", response.data);

            const userId = response.data.userId;
            if (!userId) {
                console.error("❌ userId is missing in API response!");
                return;
            }

            setCurrentUserId(userId);
            localStorage.setItem("currentUserId", userId);
            console.log("🆔 Current User ID Set:", userId);
        } catch (error) {
            console.error("❌ Error fetching user ID:", error);
        }
    };

    /** 👥 Fetch followers with their user IDs */
    const fetchFollowers = async () => {
        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("userData"));
        const email = userData?.email;

        if (!token || !email) {
            console.error("❌ No token or email found.");
            return;
        }

        try {
            console.log(`🌍 Sending request to API: https://semester-6-project-backend.onrender.com/api/users/email/${email}/followers`);
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/email/${email}/followers`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const followersList = response.data.followers || [];
            console.log("✅ Followers:", followersList);
            setFollowers(followersList);

            const followerIds = followersList.map((follower) => follower.userId);
            localStorage.setItem("followerIds", JSON.stringify(followerIds));
            console.log("🆔 Follower IDs Stored:", followerIds);
        } catch (error) {
            console.error("❌ Error fetching followers:", error);
        }
    };

    /** 💬 Fetch messages between users */
    const fetchMessages = async () => {
        if (!currentUserId || !selectedFollowerId) {
            console.log("❌ No follower selected. Skipping fetchMessages.");
            return;
        }
        try {
            console.log(`🌍 Fetching messages between ${currentUserId} and ${selectedFollowerId}`);
            const response = await axios.get(`https://semester-6-project-backend.onrender.com/api/chat/messages`, {
                params: { userId1: selectedFollowerId, userId2: currentUserId },
            });

            console.log("✅ Messages:", response.data.messages);
            setMessages(response.data.messages);
            scrollToBottom();
        } catch (error) {
            console.error("❌ Error fetching messages:", error);
        }
    };

    /** 💬 Send Message */
    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedFollowerId) return;

        const message = {
            senderId: currentUserId,
            recipientId: selectedFollowerId,
            text: newMessage,
            timestamp: new Date().toISOString(),
        };

        try {
            console.log("📩 Sending message:", message);
            await axios.post(`https://semester-6-project-backend.onrender.com/api/chat/messages`, message);
            setNewMessage("");
            fetchMessages(); // Fetch messages immediately after sending
        } catch (error) {
            console.error("❌ Error sending message:", error);
        }
    };

    /** 📩 Fetch user & followers on mount */
    useEffect(() => {
        fetchUserData();
        fetchUserId();
        fetchFollowers();

        const savedFollowerId = localStorage.getItem("selectedFollowerId");
        if (savedFollowerId) {
            setSelectedFollowerId(savedFollowerId);
            const savedFollower = followers.find((f) => f.userId === savedFollowerId);
            if (savedFollower) {
                setSelectedFollower(savedFollower);
            }
        }
    }, []);

    /** 🔄 Clear localStorage before unload */
    useEffect(() => {
        const clearLocalStorage = () => {
            localStorage.removeItem("selectedFollowerId");
        };

        window.addEventListener('beforeunload', clearLocalStorage);

        return () => {
            window.removeEventListener('beforeunload', clearLocalStorage);
        };
    }, []);

    /** 🔄 Polling for new messages */
    useEffect(() => {
        if (!selectedFollowerId) {
            console.log("❌ No follower selected. Skipping polling.");
            return;
        }

        const interval = setInterval(fetchMessages, 5000); // Poll every 5 seconds
        return () => clearInterval(interval);
    }, [selectedFollowerId, currentUserId]);

    /** Clear messages when no follower is selected */
    useEffect(() => {
        if (!selectedFollowerId) {
            setMessages([]); // Clear messages when no follower is selected
        }
    }, [selectedFollowerId]);

    /** 👤 Handle follower click */
    const handleFollowerClick = (follower) => {
        console.log("👤 Follower clicked:", follower);
        localStorage.removeItem("selectedFollowerId");
        setSelectedFollower(follower);
        setSelectedFollowerId(follower.userId); // Set selectedFollowerId
        localStorage.setItem("selectedFollowerId", follower.userId);
    };

    /** 🔑 Handle logout */
    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    /** Close dropdown when clicking outside */
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    /** Scroll to the bottom of the messages */
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    /** Format timestamp to HH:MM */
    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    /** Group messages by date */
    const groupMessagesByDate = (messages) => {
        const groupedMessages = {};
        messages.forEach((message) => {
            const date = new Date(message.timestamp).toLocaleDateString(); // Get the date in a readable format
            if (!groupedMessages[date]) {
                groupedMessages[date] = [];
            }
            groupedMessages[date].push(message);
        });
        return groupedMessages;
    };

    return (
        <div className="activity-dashboard">
            {/* Navbar */}
            {!isInIframe && <nav className="navbar">
                <Link to="/user" className="navbar-logo">User Dashboard</Link>
                <div className="nav-links">
                    <Link to="/profile" className={`nav-item ${location.pathname === "/profile" ? "active" : ""}`}>Profile</Link>
                    <Link to="/courses" className={`nav-item ${location.pathname === "/courses" ? "active" : ""}`}>Courses</Link>
                    <Link to="/matching" className={`nav-item ${location.pathname === "/matching" ? "active" : ""}`}>Matching</Link>
                    <Link to="/createpost" className={`nav-item ${location.pathname === "/createpost" ? "active" : ""}`}>Create/Manage</Link>
                    {/* Profile Dropdown */}
                    <div className="profile-section" ref={dropdownRef}>
                        <FaUserCircle className="user-icon" onClick={() => setDropdownOpen(!dropdownOpen)} />
                        <span className="user-name" onClick={() => setDropdownOpen(!dropdownOpen)}>
                            {userName}
                        </span>
                        {dropdownOpen && (
                            <div className={`dropdown-menu ${dropdownOpen ? "show" : ""}`}>
                                <button onClick={handleLogout} className="dropdown-item logout-btn">Logout</button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>}

            {/* Main Content */}
            <div className="dashboard-content">
                {/* Followers List */}
                <div className="follower-list">
                    <h2>Followers</h2>
                    <ul>
                        {followers.map((follower) => (
                            <li key={follower.userId} onClick={() => handleFollowerClick(follower)}>
                                {follower.name}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Chat Area */}
                <div className="chat-area">
                    <div className="chat-header">
                        <h2>Chat with {selectedFollower ? selectedFollower.name : "Select a follower"}</h2>
                    </div>
                    <div className="messages">
  {selectedFollowerId &&
    Object.entries(groupMessagesByDate(messages)).map(([date, messagesForDate]) => (
      <div key={date}>
        {/* Display the date */}
        <div className="message-date">{date}</div>

        {/* Render messages for this date */}
        {messagesForDate.map((message, index) => (
          <div
            key={index}
            className={`message ${
              message.senderId === currentUserId ? "sent" : "received"
            }`}
          >
            <div className="message-content">
              <p>{message.text}</p>
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
          </div>
        ))}
      </div>
    ))}
  <div ref={messagesEndRef} /> {/* Auto-scroll to this element */}
</div>
                    {selectedFollower && (
                        <div className="message-input">
                            <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." />
                            <button onClick={handleSendMessage}>Send</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Chatrooms;