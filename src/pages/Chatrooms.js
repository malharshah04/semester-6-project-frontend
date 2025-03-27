import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { FaUserCircle, FaGlobe, FaUserFriends } from "react-icons/fa";
import axios from "axios";
import "./Chatrooms.css";
import { FaPhone, FaVideo, FaTimes } from "react-icons/fa";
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
    const [skills, setSkills] = useState([]); // State to store fetched skills
    const [showClearChatPopup, setShowClearChatPopup] = useState(false);
    const [showProfilePopup, setShowProfilePopup] = useState(false);
const [profileData, setProfileData] = useState(null);
const [profilePicture, setProfilePicture] = useState("default-avatar.png");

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
    
            const userId = response.data.userId;
            if (!userId) {
                console.error("❌ userId is missing in API response!");
                return;
            }
    
            setCurrentUserId(userId);
            localStorage.setItem("currentUserId", userId);
            console.log("🆔 Current User ID Set:", userId);
    
            // Fetch followers only once on page load
            fetchFollowers();
        } catch (error) {
            console.error("❌ Error fetching user ID:", error);
        }
    };
    
    /** 👥 Fetch followers with their user IDs */
    const fetchFollowers = async () => {
      console.log("🚀 Fetching followers...");
      
      const token = localStorage.getItem("token");
      const userData = JSON.parse(localStorage.getItem("userData"));
      const email = userData?.email;
  
      if (!token || !email) {
          console.error("❌ No token or email found.");
          return;
      }
  
      try {
          // Step 1: Fetch the followers list
          const response = await axios.get(
              `https://semester-6-project-backend.onrender.com/api/users/email/${email}/followers`,
              { headers: { Authorization: `Bearer ${token}` } }
          );
  
          let followersList = response.data.followers || [];
          console.log("✅ Followers:", followersList);
  
          // Step 2: Fetch profile images for each follower
          const updatedFollowers = await Promise.all(
              followersList.map(async (follower) => {
                  try {
                      const imgResponse = await axios.get(
                          `https://semester-6-project-backend.onrender.com/api/users/profileImage/${follower.userId}`
                      );
                      return { ...follower, profilePicture: imgResponse.data.profilePicture || "default-avatar.png" };
                  } catch (err) {
                      console.error(`❌ Error fetching profile image for ${follower.userId}:`, err);
                      return { ...follower, profilePicture: "default-avatar.png" }; // Use default if error occurs
                  }
              })
          );
  
          // Step 3: Update the state with followers and profile images
          setFollowers(updatedFollowers);
  
          // Save follower IDs in local storage
          const followerIds = updatedFollowers.map((follower) => follower.userId);
          localStorage.setItem("followerIds", JSON.stringify(followerIds));
  
          // Maintain selected follower with updated profile image
          if (selectedFollowerId) {
              const updatedFollower = updatedFollowers.find(f => f.userId === selectedFollowerId);
              if (updatedFollower) {
                  setSelectedFollower(updatedFollower);
              }
          }
      } catch (error) {
          console.error("❌ Error fetching followers:", error);
      }
  };
  
    

    /** 💬 Fetch direct messages between users */
    const fetchDirectMessages = async (followerIdToFetch = null) => {
        const idToUse = followerIdToFetch || selectedFollowerId;
        
        if (!currentUserId || !idToUse) {
            console.log("❌ No follower selected. Skipping fetchDirectMessages.");
            return;
        }
    
        try {
            console.log(`🌍 Fetching messages between ${currentUserId} and ${idToUse}`);
            const response = await axios.get(`https://semester-6-project-backend.onrender.com/api/chat/messages`, {
                params: { userId1: idToUse, userId2: currentUserId },
            });
    
            console.log("✅ Messages:", response.data.messages);
            
            // Only update state if new messages are different from the current ones
            setMessages((prevMessages) => {
                if (JSON.stringify(prevMessages) !== JSON.stringify(response.data.messages)) {
                    return response.data.messages;
                }
                return prevMessages;
            });
    
            scrollToBottom();
        } catch (error) {
            console.error("❌ Error fetching messages:", error);
        }
    };
    

    /** 🌐 Fetch global messages */
    const fetchGlobalMessages = async (selectedSkill) => {
        if (!selectedSkill) return;
    
        try {
            console.log(`🌍 Fetching messages for skill: ${selectedSkill}`);
            const token = localStorage.getItem("token");
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/global/messages/${selectedSkill}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
    
            setGlobalMessages(response.data.messages);
            scrollToBottom();
        } catch (error) {
            console.error(`❌ Error fetching messages for ${selectedSkill}:`, error);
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
                await axios.post(`https://semester-6-project-backend.onrender.com/api/chat/messages`, message);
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
                await axios.post(`https://semester-6-project-backend.onrender.com/api/global/messages/${selectedSkill}`, message, {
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
    
    const clearChat = async () => {
      if (!selectedFollowerId || !currentUserId) return;
      try {
          const response = await axios.delete("https://semester-6-project-backend.onrender.com/api/chat/clear", {
              data: { userId1: currentUserId, userId2: selectedFollowerId },
              headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
          });
          if (response.status === 200) {
              setMessages([]);
              setShowClearChatPopup(false);
              alert("Chat cleared successfully!");
          } else {
              alert("Failed to clear chat. Please try again.");
          }
      } catch (error) {
          console.error("Error clearing chat:", error);
          alert("An error occurred while clearing chat.");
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
        const currentUserId = currentUserId;
        if (!currentUserId) {
            console.error("Logged-in user ID not found.");
            return;
        }

        const response = await axios.post(
            `https://semester-6-project-backend.onrender.com/api/users/send-follow-request`,
            { currentUserId, otherUserId },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        console.log("Follow request sent:", response.data);
        alert("Follow request sent successfully!");
    } catch (error) {
        console.error("Error sending follow request:", error);
        alert("Failed to send follow request.");
    }
};

  const fetchProfileData = async (userId) => {
    try {
        const token = localStorage.getItem("token");

        if (!userId) {
            console.error("❌ No userId provided for fetching profile data.");
            return null;
        }

        const response = await axios.get(
            `https://semester-6-project-backend.onrender.com/api/users/profile/${userId}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data) {
            console.log("✅ Profile Data:", response.data);
            setProfileData(response.data);
            return response.data; // ✅ Return full profile data
        } else {
            console.error("❌ No profile data received!");
            return null;
        }
    } catch (error) {
        console.error("❌ Error fetching profile data:", error);
        return null;
    }
};



    /** 📩 Fetch user data on mount */
    useEffect(() => {
      fetchUserData();
      fetchUserId(); // This will also fetch followers after setting user ID
  
      // ✅ Default to Global Chat
      setChatMode("global");
  
      // ✅ Fetch and Select First Available Skill Automatically
      const fetchInitialSkills = async () => {
          try {
              console.log("🌍 Fetching skills...");
              const token = localStorage.getItem("token");
              const response = await axios.get("https://semester-6-project-backend.onrender.com/api/skills", {
                  headers: { Authorization: `Bearer ${token}` },
              });
  
              const availableSkills = response.data.skills || [];
              setSkills(availableSkills);
  
              
          } catch (error) {
              console.error("❌ Error fetching skills:", error);
          }
      };
  
      fetchInitialSkills(); // ✅ Fetch skills on mount
  }, []);

  const handleUserClick = async (userId) => {
    if (!userId) return;
    const profile = await fetchProfileData(userId);
    if (profile) {
        setProfileData(profile);
        setShowProfilePopup(true);
    }
};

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
  fetchUserId().then(() => {
      fetchUserProfileImage(); // ✅ Fetch profile image after getting userId
  });
}, []);


    // Set up a polling interval to refresh followers list
    useEffect(() => {
        if (selectedFollowerId) {
            fetchFollowers();
        }
    }, [selectedFollowerId]);
    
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
        if (chatMode === "direct" && selectedFollowerId) {
            const interval = setInterval(fetchDirectMessages, 5000); // Fetch messages only
            return () => clearInterval(interval);
        }
    }, [chatMode, selectedFollowerId]); // Removed currentUserId dependency
    
    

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
    const handleFollowerClick = async (follower) => {
      console.log("👤 New follower selected:", follower.name);
      setSelectedFollower(follower);
      setSelectedFollowerId(follower.userId);
      localStorage.setItem("selectedFollowerId", follower.userId);
      setChatMode("direct");
  
      // Fetch updated profile data
      const profile = await fetchProfileData(follower.userId);
  
      if (profile) {
          // ✅ Update followers list dynamically with all new profile data
          setFollowers((prevFollowers) =>
              prevFollowers.map((f) =>
                  f.userId === follower.userId 
                      ? { ...f, ...profile }  // ✅ Replace all profile data
                      : f
              )
          );
  
          // ✅ Also update selectedFollower with the new profile data
          setSelectedFollower((prevSelected) => ({
              ...prevSelected,
              ...profile
          }));
      }
  
      setShowProfilePopup(true);
  };
  
  
  
  
    useEffect(() => {
      const handleClickOutside = (event) => {
          if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
              setDropdownOpen(false);
          }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    let interval;
    if (chatMode === "global" && selectedSkill) {
      // Fetch global messages immediately when the skill is selected
      fetchGlobalMessages(selectedSkill);
  
      // Set up an interval to fetch global messages every 5 seconds
      interval = setInterval(() => {
        fetchGlobalMessages(selectedSkill);
      }, 5000); // 5 seconds
    }
  
    // Clear the interval when the component unmounts or the skill changes
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [chatMode, selectedSkill]); // Depend on chatMode and selectedSkill
   
    /** 🌐 Handle switch to global chat */
    const handleGlobalChatClick = async () => {
        setChatMode("global");
        setSelectedFollower(null);
        setSelectedFollowerId(null);
        localStorage.removeItem("selectedFollowerId");
    
        try {
            console.log("🌍 Fetching skills...");
            const token = localStorage.getItem("token");
            const response = await axios.get("https://semester-6-project-backend.onrender.com/api/skills", {
                headers: { Authorization: `Bearer ${token}` },
            });
    
            setSkills(response.data.skills || []);
            console.log("✅ Skills fetched:", response.data.skills);
        } catch (error) {
            console.error("❌ Error fetching skills:", error);
        }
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
    /** Group messages by date */
    const groupMessagesByDate = (messagesToGroup) => {
        const groups = {};
      
        messagesToGroup.forEach((message) => {
            // Log the raw timestamp received
            console.log("Received timestamp:", message.timestamp);
    
            let date;
            if (message.timestamp && message.timestamp._seconds) {
                // Convert Firestore Timestamp to JavaScript Date
                date = new Date(message.timestamp._seconds * 1000);
            } else {
                // Fallback if timestamp is already a valid Date string
                date = new Date(message.timestamp);
            }
    
            // Log the converted Date object
            console.log("Converted Date Object:", date);
    
            // Format the date as "Month Day, Year" (e.g., "March 17, 2025")
            const dateString = date.toLocaleDateString([], {
                year: "numeric",
                month: "long",
                day: "numeric",
            });
    
            console.log("Formatted date:", dateString);
      
            // Group messages by date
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
              style={
                chatMode === "global" && message.senderId !== currentUserId
                  ? {
                      cursor: "pointer",
                      textDecoration: "underline",
                    }
                  : {}
              }
            >
              <div className="message-header">
  <span 
    className="sender-name" 
    style={{ cursor: "pointer", textDecoration: "underline", color: "blue" }}
    onClick={() => handleUserClick(message.senderId)}
  >
    {displayName}
  </span>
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
  {!isInIframe && (
    <nav className="navbar">
      <Link to="/user" className="navbar-logo">User Dashboard</Link>
      <div className="nav-links">
        
        <Link to="/alumni" className={`nav-item ${location.pathname === "/alumni" ? "active" : ""}`}>Alumni</Link> 
        <Link to="/courses" className={`nav-item ${location.pathname === "/courses" ? "active" : ""}`}>Courses</Link>
        <Link to="/createpost" className={`nav-item ${location.pathname === "/createpost" ? "active" : ""}`}>Create/Manage</Link>
        <Link to="/matching" className={`nav-item ${location.pathname === "/matching" ? "active" : ""}`}>Matching</Link>
        <Link to="/profile" className={`nav-item ${location.pathname === "/profile" ? "active" : ""}`}>Profile</Link>
        
        {/* Profile Dropdown */}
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

      </div>
    </nav>
  )}

  {/* Chat Container */}
  <div className="chat-container">
    {/* Sidebar */}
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

      {/* Display Skills in Global Mode */}
      {chatMode === "global" && (
        <div className="skills-list">
          <h3>Skills
            
          </h3>
          
          {skills.length === 0 ? (
            <div className="no-skills">No skills available</div>
          ) : (
            skills.map((skill, index) => (
              <div
                key={index}
                className={`skill-item ${selectedSkill === skill ? "active" : ""}`}
                onClick={() => setSelectedSkill(skill)}
              >
                <FaGlobe className="skill-icon" />
                
                <span className="skill-name">{skill}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Display Followers in Direct Mode */}
      {chatMode === "direct" && (
       <div className="followers-list">
       <h3>Followers</h3>
       {followers.length === 0 ? (
           <div className="no-followers">No followers yet</div>
       ) : (
        followers.map((follower) => (
          <div
          key={follower.userId}
          className={`follower-item ${selectedFollower?.userId === follower.userId ? "active" : ""}`}
          onClick={() => handleFollowerClick(follower)}
      >
          <img 
              src={follower.profilePicture || "default-avatar.png"}  // ✅ Updated profile image
              alt="Profile" 
              className="follower-avatar"
          />
          <div className="follower-name">{follower.name}</div>
      </div>
      ))
      
       )}
   </div>
   
      )}
    </div>

    {/* Chat Content */}
    <div className="chat-content">
  <div className="chat-header">
    {chatMode === "direct" && selectedFollower ? (
      <h3>Chat with {selectedFollower.name}</h3>
    ) : chatMode === "global" ? (
      <div className="global-chat-header">
        <h3>Global Chat - {selectedSkill || "Select a skill"}</h3>
          
      </div>
    ) : (
      <h3>Select a follower to chat</h3>
    )}
  </div>
  {showClearChatPopup && (
                <div className="clear-chat-popup">
                    <p>Are you sure you want to clear the chat?</p>
                    <button onClick={clearChat}>Yes</button>
                    <button onClick={() => setShowClearChatPopup(false)}>No</button>
                </div>
            )}

      {/* Messages Container */}
      <div className="messages-container">
  {/* Navbar for Direct Chat */}
  {chatMode === "direct" && selectedFollower && (
    <div className="chat-navbar">
      <div className="chat-navbar-content">
        <div className="follower-name">{selectedFollower.name}</div>
        <div className="chat-navbar-icons">
          <button className="icon-button" onClick={() => console.log("Audio call clicked")}>
            <FaPhone /> {/* Audio call icon */}
          </button>
          <button className="icon-button" onClick={() => console.log("Video call clicked")}>
            <FaVideo /> {/* Video call icon */}
          </button>
          <button className="icon-button clear-chat-button" onClick={() => setShowClearChatPopup(true)}>
      <FaTimes />
  </button>
                      {dropdownOpen && (
              <div className="dropdown-menu">
                <button className="dropdown-item" onClick={() => console.log("Clear chat clicked")}>
                  Clear Chat
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
  )}


  {/* Messages */}
  {renderMessages()}
  <div ref={messagesEndRef} />
</div>

      {/* Message Input */}
      <div className="message-input">
        <input
          type="text"
          placeholder={
            chatMode === "direct" && !selectedFollower
              ? "Select a follower to start chatting"
              : chatMode === "global" && !selectedSkill
              ? "Select a skill to start chatting"
              : "Type a message..."
          }
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          disabled={(chatMode === "direct" && !selectedFollower) || (chatMode === "global" && !selectedSkill)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
        />
        <button
          onClick={handleSendMessage}
          disabled={(chatMode === "direct" && !selectedFollower) || (chatMode === "global" && !selectedSkill)}
        >
          Send
        </button>
      </div>
    </div>
  </div>
  {showProfilePopup && profileData && (
  <div className="profile-popup">
    <div className="profile-popup-content">
      <span className="close-button" onClick={() => setShowProfilePopup(false)}>×</span>
      <img src={profileData.profilePicture || "default-avatar.png"} alt="Profile" className="profile-image" />
      <p><h3>{profileData.name || "No Name Available"}</h3></p>
      <p><strong>Bio:</strong> {profileData.bio || "No bio available."}</p>
      <p><strong>Skills:</strong> {(profileData.skills && profileData.skills.length > 0) ? profileData.skills.join(", ") : "No skills listed."}</p>
      <p><strong>Followers:</strong> {profileData.followers ? profileData.followers.length : 0}</p>
      <p><strong>Following:</strong> {profileData.following ? profileData.following.length : 0}</p>
      
      {/* Connect Button */}
      <button className="connect-button" onClick={() => handleConnect(profileData.userId)}>
        Connect
      </button>
    </div>
  </div>
)}



</div>

    );
}

export default Chatrooms;