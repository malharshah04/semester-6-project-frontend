import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import axios from "axios";
import "./CreatePost.css";


const CreatePost = () => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [filePath, setFilePath] = useState(null);
  const [signedUrl, setSignedUrl] = useState(null);
  const [description, setDescription] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fetchingPreview, setFetchingPreview] = useState(false);
  const [userName, setUserName] = useState("User");
  const [error, setError] = useState(null);
  const [posts, setPosts] = useState([]); // State for feed posts
  const dropdownRef = useRef(null);
  const [profilePicture, setProfilePicture] = useState("default-avatar.png");    
  const [profileData, setProfileData] = useState(null);

  
    // Cleanup function to clear the interval
   // Dependency ensures it re-runs when filePath changes
  
  // Fetch user data on component mount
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
        const response = await axios.get(
          `https://semester-6-project-backend.onrender.com/api/users/email/${email}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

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
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem("userData"));
        if (!userData?.email) return;
  
        const response = await axios.get(
          `https://semester-6-project-backend.onrender.com/api/users/email/${userData.email}/posts`
        );
  
        if (response.data.success) {
          // Refresh URLs for each post
          const postsWithRefreshedUrls = await Promise.all(
            response.data.posts.map(async (post) => {
              if (post.filePath) {
                try {
                  const refreshResponse = await axios.post(
                    `https://semester-6-project-backend.onrender.com/api/users/email/${userData.email}/refresh-url`,
                    { filePath: post.filePath }
                  );
                  return { ...post, url: refreshResponse.data.signedUrl };
                } catch (error) {
                  console.error("Error refreshing URL:", error);
                  return post; // Return original post if refresh fails
                }
              }
              return post;
            })
          );
          setPosts(postsWithRefreshedUrls);
        }
      } catch (error) {
        console.error("Error fetching posts:", error);
      }
    };
  
    fetchPosts();
    const interval = setInterval(fetchPosts, 30 * 60 * 1000); // Refresh every 30 minutes
  
    return () => clearInterval(interval);
  }, []);
    
  useEffect(() => {
    // Function to generate signed URL
    const generateSignedUrl = async () => {
      if (!filePath) return;
      try {
        await handlePreview();
      } catch (error) {
        console.error("Error updating signed URL:", error);
      }
    };
  
    // Generate the signed URL immediately
    generateSignedUrl();
  
    const interval = setInterval(generateSignedUrl, 20 * 60 * 60 * 1000); // 20 hours

    return () => clearInterval(interval);
  }, [filePath]); 
    // Poll every 10 seconds
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleNavClick = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    navigate("/login");
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result.split(",")[1]; // Extract base64 data
        setFile({ file: base64String, fileName: selectedFile.name }); // Store base64 and file name
      };
      reader.readAsDataURL(selectedFile); // Convert file to base64
    }
  };
  
  const handleLike = async (postId) => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData"));
      if (!userData || !userData.email) {
        throw new Error("User data or email not found in localStorage.");
      }
  
      const email = userData.email;
  
      // Toggle like for the post
      const response = await axios.post(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/like-post`,
        {
          postId: postId,
        }
      );
  
      // Update the posts state
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? { ...post, likes: response.data.likes, liked: !post.liked }
            : post
        )
      );
    } catch (error) {
      console.error("Error liking post:", error);
      alert("Failed to like post.");
    }
  };
  const handleComment = (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? { ...post, showComments: !post.showComments }
          : post
      )
    );
  };
  const handleCommentChange = (postId, value) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId ? { ...post, newComment: value } : post
      )
    );
  };
  const handleAddComment = async (postId) => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData"));
      if (!userData || !userData.email) {
        throw new Error("User data or email not found in localStorage.");
      }
  
      const email = userData.email;
      const post = posts.find((post) => post.id === postId);
  
      if (!post || !post.newComment) {
        throw new Error("No comment to add.");
      }
  
      // Add the comment to the post
      const response = await axios.post(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/add-comment`,
        {
          postId: postId,
          comment: post.newComment,
        }
      );
  
      // Update the posts state
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? { ...post, comments: response.data.comments, newComment: "" }
            : post
        )
      );
    } catch (error) {
      console.error("Error adding comment:", error);
      alert("Failed to add comment.");
    }
  };
  const handleCloseComments = (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId ? { ...post, showComments: false } : post
      )
    );
  };

  
  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file to upload!");
      return;
    }
  
    setUploading(true);
  
    try {
      // Get userData from localStorage and parse it
      const userData = JSON.parse(localStorage.getItem("userData"));
      if (!userData || !userData.email) {
        throw new Error("User data or email not found in localStorage.");
      }
  
      const email = userData.email;
  
      const response = await axios.post(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/upload-file`,
        {
          file: file.file, // Base64-encoded file
          fileName: file.fileName, // File name
        }
      );
  
      setFilePath(response.data.filePath);
      alert("File uploaded successfully!");
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Failed to upload file. Please check your user data.");
    } finally {
      setUploading(false);
    }
  };

const handlePreview = async () => {
  if (!filePath) {
    alert("Please upload the file first!");
    return;
  }

  setFetchingPreview(true);
  try {
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (!userData?.email) {
      throw new Error("User data or email not found in localStorage.");
    }

    const email = userData.email;
    const token = localStorage.getItem("token");
    
    if (!token) {
      throw new Error("No authentication token found");
    }

    const response = await axios.post(
      `https://semester-6-project-backend.onrender.com/api/users/email/${email}/refresh-url`,
      { filePath },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.data?.signedUrl) {
      throw new Error("No signed URL returned from server");
    }

    setSignedUrl(response.data.signedUrl);
  } catch (error) {
    console.error("Error fetching signed URL:", error);
    
    // More specific error messages
    if (error.response) {
      // The request was made and the server responded with a status code
      console.error("Server responded with:", error.response.status);
      alert(`Server error: ${error.response.status}`);
    } else if (error.request) {
      // The request was made but no response was received
      console.error("No response received from server");
      alert("No response from server. Check your connection.");
    } else {
      // Something happened in setting up the request
      console.error("Request setup error:", error.message);
      alert(`Request error: ${error.message}`);
    }
  } finally {
    setFetchingPreview(false);
  }
};

  const handleSubmit = async (event) => {
    event.preventDefault();
  
    if (!filePath) {
      alert("Please upload the file before submitting.");
      return;
    }
  
    // Debugging: Log the retrieved user data
    const userData = localStorage.getItem("userData");
    console.log("Raw userData from localStorage:", userData);
  
    if (!userData) {
      alert("User data not found. Please log in again.");
      return;
    }
  
    let parsedUserData;
    try {
      parsedUserData = JSON.parse(userData);
      console.log("Parsed userData:", parsedUserData);
    } catch (error) {
      console.error("Error parsing userData:", error);
      alert("Invalid user data. Please log in again.");
      return;
    }
  
    const email = parsedUserData.email;
    console.log("Extracted email:", email);
  
    if (!email) {
      alert("Email not found in user data.");
      return;
    }
  
    try {
      await axios.post(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/create-post`,
        {
          filePath: filePath,
          description: description,
          hashtags: hashtags,
        }
      );
  
      alert("Post created successfully!");
      // Refresh the feed after posting
      const response = await axios.get(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/posts`
      );
      setPosts(response.data);
    } catch (error) {
      console.error("Error creating post:", error);
      alert("Failed to create post.");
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
    fetchUserProfileImage();
}, []);


  return (
    <div className="create-post-container">
      {/* Navbar */}
      <div className="user-dashboard">
        <nav className="navbar">
          <Link to="/user" className="navbar-logo">
            User Dashboard
          </Link>
          <div className="nav-links">
          <span className="nav-item" onClick={() => navigate("/alumni")}>
            Alumni
          </span>
          <span className="nav-item" onClick={() => navigate("/chatrooms")}>
            Chatrooms
          </span>
          <span className="nav-item" onClick={() => navigate("/courses")}>
            Courses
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
      </div>

      {/* Error Message */}
      {error && <div className="error-message">{error}</div>}

      {/* Create Post Section */}
      <div className="create-post">
        <h2>Create a New Post</h2>
        <form onSubmit={handleSubmit} className="post-form">
          <label>Upload Image/Video:</label>
          <input type="file" accept="image/*,video/*" onChange={handleFileChange} required />

          <div className="button-group">
            <button type="button" onClick={handleUpload} className="upload-btn" disabled={uploading}>
              {uploading ? "Uploading..." : "Upload"}
            </button>
            <button type="button" onClick={handlePreview} className="preview-btn" disabled={!filePath || fetchingPreview}>
              {fetchingPreview ? "Fetching Preview..." : "Preview"}
            </button>
          </div>

          {signedUrl && (
            <div className="preview-section">
              <iframe src={signedUrl} className="preview-iframe" title="Media Preview"></iframe>
            </div>
          )}

          <label>Description:</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write a description..."
            required
          ></textarea>

          <label>Hashtags:</label>
          <input
            type="text"
            value={hashtags}
            onChange={(e) => setHashtags(e.target.value)}
            placeholder="#hashtag1 #hashtag2"
          />

          <button type="submit" className="submit-btn">
            Post
          </button>
        </form>
      </div>

      {/* Instagram-like Feed */}
      <div className="feed">
        <h2>Your Feed</h2>
        <div className="feed-container">
          {Array.isArray(posts) && posts.length > 0 ? (
            posts.map((post) => (
                <div key={post.id} className="post">
                <div className="post-header">
                  <FaUserCircle className="user-icon" />
                  <span className="username">{post.email}</span>
                </div>
                <div className="post-media">
  {post.url ? (
    <iframe 
      src={post.url} 
      className="post-iframe" 
      title="Post Media"
      onError={(e) => {
        // Handle iframe loading error
        e.target.style.display = 'none';
        const img = document.createElement('img');
        img.src = 'fallback-image.png';
        img.alt = 'Post content unavailable';
        img.className = 'post-fallback-image';
        e.target.parentNode.appendChild(img);
      }}
    />
  ) : (
    <div className="post-media-unavailable">
      Media content unavailable
    </div>
  )}
</div>
                <div className="post-description">{post.description}</div>
                <div className="post-hashtags">{post.hashtags}</div>
                <div className="post-date">
                  {post.timestamp
                    ? new Date(
                        post.timestamp._seconds ? post.timestamp._seconds * 1000 : post.timestamp
                      ).toLocaleString()
                    : "No Date Available"}
                </div>
              
                {/* Like and Comment Buttons */}
                <div className="post-actions">
                  <button
                    className="like-btn"
                    onClick={() => handleLike(post.id)}
                    style={{ color: post.liked ? "red" : "black" }} // Change color if liked
                  >
                    {post.likes ? post.likes.length : 0} Likes
                  </button>
                  <button
                    className="comment-btn"
                    onClick={() => handleComment(post.id)}
                  >
                    {post.comments ? post.comments.length : 0} Comments
                  </button>
                </div>
              
                {/* Comment Popup */}
                {post.showComments && (
                  <div className="comment-popup">
                    <div className="comment-popup-content">
                      <h3>Comments</h3>
                      {post.comments && post.comments.map((comment, index) => (
                        <div key={index} className="comment">
                          <strong>{comment.user}:</strong> {comment.message}
                        </div>
                      ))}
                      <textarea
                        placeholder="Add a comment..."
                        value={post.newComment}
                        onChange={(e) => handleCommentChange(post.id, e.target.value)}
                      />
                      <button onClick={() => handleAddComment(post.id)}>Post Comment</button>
                      <button onClick={() => handleCloseComments(post.id)}>Close</button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p>No posts available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatePost;