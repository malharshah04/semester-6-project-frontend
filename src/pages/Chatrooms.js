import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FaUserCircle, FaGlobe, FaUserFriends } from "react-icons/fa";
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
    const [chatMode, setChatMode] = useState("direct"); // "direct" or "global"
    const [globalMessages, setGlobalMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedSkill, setSelectedSkill] = useState(null);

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
            console.log(`🌍 Sending request to API: http://localhost:5000/api/users/email/${email}`);
            const response = await axios.get(
                `http://localhost:5000/api/users/email/${email}`,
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
            console.log(`🌍 Sending request to API: http://localhost:5000/api/users/userId/${email}`);
            const response = await axios.get(
                `http://localhost:5000/api/users/userId/${email}`,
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

            // Fetch followers after setting current user ID
            fetchFollowers();
        } catch (error) {
            console.error("❌ Error fetching user ID:", error);
        }
    };

    /** 👥 Fetch followers with their user IDs */
    const fetchFollowers = async () => {
        console.log("🚀 Fetching followers...");
        setIsLoading(true);
        
        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("userData"));
        const email = userData?.email;

        if (!token || !email) {
            console.error("❌ No token or email found.");
            setIsLoading(false);
            return;
        }

        try {
            console.log(`🌍 Sending request to API: http://localhost:5000/api/users/email/${email}/followers`);
            const response = await axios.get(
                `http://localhost:5000/api/users/email/${email}/followers`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const followersList = response.data.followers || [];
            console.log("✅ Followers:", followersList);
            setFollowers(followersList);

            const followerIds = followersList.map((follower) => follower.userId);
            localStorage.setItem("followerIds", JSON.stringify(followerIds));
            console.log("🆔 Follower IDs Stored:", followerIds);
            
            // If a follower was previously selected, find it in the new follower list
            if (selectedFollowerId) {
                const updatedFollower = followersList.find(f => f.userId === selectedFollowerId);
                if (updatedFollower) {
                    setSelectedFollower(updatedFollower);
                }
            }
            
            setIsLoading(false);
        } catch (error) {
            console.error("❌ Error fetching followers:", error);
            setIsLoading(false);
        }
    };

    /** 💬 Fetch direct messages between users */
    const fetchDirectMessages = async (followerIdToFetch = null) => {
        const idToUse = followerIdToFetch || selectedFollowerId;
        
        if (!currentUserId || !idToUse) {
            console.log("❌ No follower selected. Skipping fetchDirectMessages.");
            return;
        }
        
        setIsLoading(true);
        
        try {
            console.log(`🌍 Fetching messages between ${currentUserId} and ${idToUse}`);
            const response = await axios.get(`http://localhost:5000/api/chat/messages`, {
                params: { userId1: idToUse, userId2: currentUserId },
            });

            console.log("✅ Messages:", response.data.messages);
            setMessages(response.data.messages);
            scrollToBottom();
            setIsLoading(false);
        } catch (error) {
            console.error("❌ Error fetching messages:", error);
            setIsLoading(false);
        }
    };

    /** 🌐 Fetch global messages */
    const fetchGlobalMessages = async (selectedSkill) => {
        if (!selectedSkill) return; // Ensure a skill is selected
    
        setIsLoading(true);
    
        try {
            console.log(`🌍 Fetching messages for skill: ${selectedSkill}`);
            const token = localStorage.getItem("token");
            const response = await axios.get(`http://localhost:5000/api/global/messages/${selectedSkill}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
    
            console.log(`✅ Messages for ${selectedSkill}:`, response.data.messages);
            setGlobalMessages(response.data.messages);
            scrollToBottom();
        } catch (error) {
            console.error(`❌ Error fetching messages for ${selectedSkill}:`, error);
        } finally {
            setIsLoading(false);
        }
    };
    
    /** 💬 Send Message (Direct or Global) */
    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;
    
        if (chatMode === "direct") {
            if (!selectedFollowerId) return;
    
            const message = {
                senderId: currentUserId,
                recipientId: selectedFollowerId,
                text: newMessage,
                timestamp: new Date().toISOString(),
            };
    
            try {
                console.log("📩 Sending direct message:", message);
                await axios.post(`http://localhost:5000/api/chat/messages`, message);
                setNewMessage("");
                fetchDirectMessages(); // Fetch messages immediately after sending
            } catch (error) {
                console.error("❌ Error sending direct message:", error);
            }
        } else {
            // Global message to a skill-based chatroom
            if (!selectedSkill) {
                console.error("❌ No skill selected for global message.");
                return;
            }
    
            const message = {
                senderId: currentUserId,
                senderName: userName,
                text: newMessage,
                timestamp: new Date().toISOString(),
            };
    
            try {
                console.log(`📩 Sending message to skill: ${selectedSkill}`, message);
                const token = localStorage.getItem("token");
                await axios.post(`http://localhost:5000/api/global/messages/${selectedSkill}`, message, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setNewMessage("");
                fetchGlobalMessages(selectedSkill); // Refresh messages for the selected skill
            } catch (error) {
                console.error(`❌ Error sending message to ${selectedSkill}:`, error);
            }
        }
    };
    
    /** 📩 Handle direct message click */
    const handleDirectMessageClick = (message) => {
        if (message.senderId === currentUserId) {
            // This is a message I sent, so the recipient is the user I want to chat with
            const recipientId = message.recipientId;
            const targetFollower = followers.find(f => f.userId === recipientId);
            
            if (targetFollower) {
                console.log("🔗 Direct message clicked, switching to chat with:", targetFollower.name);
                setSelectedFollower(targetFollower);
                setSelectedFollowerId(recipientId);
                localStorage.setItem("selectedFollowerId", recipientId);
                setChatMode("direct");
                // Fetch direct messages with this follower
                fetchDirectMessages(recipientId);
            } else {
                // User not found in followers, try to fetch updated followers list
                console.log("🔍 User not found in followers, refreshing list...");
                fetchFollowers().then(() => {
                    // Try to find the user again after refresh
                    const refreshedTarget = followers.find(f => f.userId === recipientId);
                    if (refreshedTarget) {
                        setSelectedFollower(refreshedTarget);
                        setSelectedFollowerId(recipientId);
                        localStorage.setItem("selectedFollowerId", recipientId);
                        setChatMode("direct");
                        fetchDirectMessages(recipientId);
                    } else {
                        console.error("❌ User not found in followers list after refresh");
                    }
                });
            }
        } else {
            // This is a message I received, so the sender is the user I want to chat with
            const senderId = message.senderId;
            const targetFollower = followers.find(f => f.userId === senderId);
            
            if (targetFollower) {
                console.log("🔗 Direct message clicked, switching to chat with:", targetFollower.name);
                setSelectedFollower(targetFollower);
                setSelectedFollowerId(senderId);
                localStorage.setItem("selectedFollowerId", senderId);
                setChatMode("direct");
                // Fetch direct messages with this follower
                fetchDirectMessages(senderId);
            } else {
                // User not found in followers, try to fetch updated followers list
                console.log("🔍 User not found in followers, refreshing list...");
                fetchFollowers().then(() => {
                    // Try to find the user again after refresh
                    const refreshedTarget = followers.find(f => f.userId === senderId);
                    if (refreshedTarget) {
                        setSelectedFollower(refreshedTarget);
                        setSelectedFollowerId(senderId);
                        localStorage.setItem("selectedFollowerId", senderId);
                        setChatMode("direct");
                        fetchDirectMessages(senderId);
                    } else {
                        console.error("❌ User not found in followers list after refresh");
                    }
                });
            }
        }
    };

    /** 📩 Fetch user data on mount */
    useEffect(() => {
        fetchUserData();
        fetchUserId(); // This will fetch followers after setting user ID
        
        const savedChatMode = localStorage.getItem("chatMode");
        if (savedChatMode) {
            setChatMode(savedChatMode);
            // If chat mode is global, fetch global messages
            if (savedChatMode === "global") {
                fetchGlobalMessages();
            }
        } else {
            // Default to global chat if no mode is saved
            fetchGlobalMessages();
        }
        
        const savedFollowerId = localStorage.getItem("selectedFollowerId");
        if (savedFollowerId) {
            setSelectedFollowerId(savedFollowerId);
        }
    }, []);

    // Set up a polling interval to refresh followers list
    useEffect(() => {
        const followerInterval = setInterval(fetchFollowers, 30000); // Poll every 30 seconds
        return () => clearInterval(followerInterval);
    }, []);

    /** 🔄 Clear localStorage before unload */
    useEffect(() => {
        const clearLocalStorage = () => {
            localStorage.removeItem("selectedFollowerId");
            // We keep the chatMode in localStorage
        };

        window.addEventListener('beforeunload', clearLocalStorage);

        return () => {
            window.removeEventListener('beforeunload', clearLocalStorage);
        };
    }, []);

    /** 🔄 Polling for new messages */
    useEffect(() => {
        if (chatMode === "direct") {
            if (!selectedFollowerId) {
                console.log("❌ No follower selected. Skipping polling.");
                return;
            }
            const interval = setInterval(() => fetchDirectMessages(), 5000); // Poll every 5 seconds
            return () => clearInterval(interval);
        } else {
            // Global chat polling
            const interval = setInterval(fetchGlobalMessages, 5000); // Poll every 5 seconds
            return () => clearInterval(interval);
        }
    }, [chatMode, selectedFollowerId, currentUserId]);

    /** 🔄 Effect to save chat mode to localStorage */
    useEffect(() => {
        localStorage.setItem("chatMode", chatMode);
    }, [chatMode]);

    /** 🔄 Effect to update selectedFollower when followers list changes */
    useEffect(() => {
        if (selectedFollowerId && followers.length > 0) {
            const matchingFollower = followers.find(f => f.userId === selectedFollowerId);
            if (matchingFollower) {
                setSelectedFollower(matchingFollower);
            }
        }
    }, [followers, selectedFollowerId]);

    useEffect(() => {
        if (selectedSkill) {
            fetchGlobalMessages(selectedSkill);
        }
    }, [selectedSkill]);
    
    /** 🔄 Effect to fetch direct messages when selectedFollowerId changes */
    useEffect(() => {
        if (chatMode === "direct" && selectedFollowerId && currentUserId) {
            fetchDirectMessages();
        }
    }, [chatMode, selectedFollowerId, currentUserId]);

    /** Clear messages when no follower is selected in direct mode */
    useEffect(() => {
        if (chatMode === "direct" && !selectedFollowerId) {
            setMessages([]); // Clear messages when no follower is selected
        }
    }, [selectedFollowerId, chatMode]);

    /** 👤 Handle follower click */
    const handleFollowerClick = (follower) => {
        console.log("👤 Follower clicked:", follower);
        setSelectedFollower(follower);
        setSelectedFollowerId(follower.userId); // Set selectedFollowerId
        localStorage.setItem("selectedFollowerId", follower.userId);
        setChatMode("direct"); // Switch to direct chat mode
        
        // Fetch messages immediately after selecting a follower (will be handled by useEffect)
    };
   
    /** 🌐 Handle switch to global chat */
    const handleGlobalChatClick = (skill) => {
        setSelectedSkill(skill);
        setChatMode("global");
        setSelectedFollower(null);
        setSelectedFollowerId(null);
        localStorage.removeItem("selectedFollowerId");
        fetchGlobalMessages(); // Fetch global messages immediately after switching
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
    const groupMessagesByDate = (messagesToGroup) => {
        const groups = {};
        
        messagesToGroup.forEach(message => {
            const date = new Date(message.timestamp);
            const dateString = date.toLocaleDateString([], { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
            
            if (!groups[dateString]) {
                groups[dateString] = [];
            }
            
            groups[dateString].push(message);
        });
        
        return groups;
    };

    /** Get the display name for a message */
    const getMessageDisplayName = (message) => {
        // If it's a global message, use the senderName from the message
        if (chatMode === "global") {
            return message.senderName || "Unknown";
        }
        
        // For direct messages, use the name from the followers list
        if (message.senderId === currentUserId) {
            return "You";
        } else {
            // Find the follower that matches the senderId
            const follower = followers.find(f => f.userId === message.senderId);
            return follower ? follower.name : "Unknown";
        }
    };

    /** Render the messages list */
    const renderMessages = () => {
        const messagesToRender = chatMode === "direct" ? messages : globalMessages;
        
        if (messagesToRender.length === 0) {
            return (
                <div className="empty-messages">
                    {chatMode === "direct" && selectedFollower ? (
                        <p>No messages yet with {selectedFollower.name}. Say hello!</p>
                    ) : chatMode === "direct" ? (
                        <p>Select a follower to start chatting</p>
                    ) : (
                        <p>No global messages yet. Be the first to say something!</p>
                    )}
                </div>
            );
        }
        
        const groupedMessages = groupMessagesByDate(messagesToRender);
        
        return Object.entries(groupedMessages).map(([date, dateMessages]) => (
            <div key={date} className="message-group">
                <div className="date-divider">
                    <span>{date}</span>
                </div>
                
                {dateMessages.map((message, index) => {
                    const isSender = message.senderId === currentUserId;
                    const displayName = getMessageDisplayName(message);
                    
                    return (
                        <div 
                            key={index} 
                            className={`message ${isSender ? "sent" : "received"}`}
                            onClick={() => {
                                // If it's a clickable message in global chat
                                if (chatMode === "global" && message.senderId !== currentUserId) {
                                    handleDirectMessageClick(message);
                                }
                            }}
                            style={chatMode === "global" && message.senderId !== currentUserId ? {
                                cursor: "pointer",
                                textDecoration: "underline",
                            } : {}}
                        >
                            <div className="message-header">
                                <span className="sender-name">{displayName}</span>
                                <span className="timestamp">{formatTime(message.timestamp)}</span>
                            </div>
                            <div className="message-content">{message.text}</div>
                        </div>
                    );
                })}
            </div>
        ));
    };

    /** Render the chat interface */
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
            
            <div className="chat-container">
                <div className="sidebar">
                    <div className="chat-tabs">
                        <div 
                            className={`chat-tab ${chatMode === "global" ? "active" : ""}`}
                            onClick={() => handleGlobalChatClick(selectedSkill)}
                        >
                            <FaGlobe className="tab-icon" />
                            <span>Global</span>
                        </div>
                        <div 
                            className={`chat-tab ${chatMode === "direct" ? "active" : ""}`}
                            onClick={() => setChatMode("direct")}
                        >
                            <FaUserFriends className="tab-icon" />
                            <span>Direct</span>
                        </div>
                    </div>
                    
                    {chatMode === "direct" && (
                        <div className="followers-list">
                            <h3>Followers</h3>
                            {isLoading && <div className="loading">Loading followers...</div>}
                            {!isLoading && followers.length === 0 && (
                                <div className="no-followers">No followers yet</div>
                            )}
                            {!isLoading && followers.map((follower) => (
                                <div
                                    key={follower.userId}
                                    className={`follower-item ${
                                        selectedFollower?.userId === follower.userId ? "active" : ""
                                    }`}
                                    onClick={() => handleFollowerClick(follower)}
                                >
                                    <div className="follower-avatar">
                                        <FaUserCircle />
                                    </div>
                                    <div className="follower-name">{follower.name}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                
                <div className="chat-content">
                    <div className="chat-header">
                        {chatMode === "direct" && selectedFollower ? (
                            <h3>Chat with {selectedFollower.name}</h3>
                        ) : chatMode === "global" ? (
                            <h3>Global Chat</h3>
                        ) : (
                            <h3>Select a follower to chat</h3>
                        )}
                    </div>
                    
                    <div className="messages-container">
                        {isLoading ? (
                            <div className="loading">Loading messages...</div>
                        ) : (
                            renderMessages()
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    
                    <div className="message-input">
                        <input
                            type="text"
                            placeholder={
                                chatMode === "direct" && !selectedFollower
                                    ? "Select a follower to start chatting"
                                    : "Type a message..."
                            }
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            disabled={chatMode === "direct" && !selectedFollower}
                            onKeyPress={(e) => {
                                if (e.key === "Enter") {
                                    handleSendMessage();
                                }
                            }}
                        />
                        <button 
                            onClick={handleSendMessage}
                            disabled={chatMode === "direct" && !selectedFollower}
                        >
                            Send
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Chatrooms;