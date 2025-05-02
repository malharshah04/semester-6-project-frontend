import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import axios from "axios";
import "./User.css";

function User() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("User");
  const [error, setError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [posts, setPosts] = useState([]);
  const [followersPosts, setFollowersPosts] = useState([]);
  const dropdownRef = useRef(null);
  const [profileData, setProfileData] = useState(null);
  const [profilePicture, setProfilePicture] = useState("default-avatar.png");

  // Function to refresh URLs for posts
  const refreshPostUrls = async (postList) => {
    const token = localStorage.getItem("token");
    const userData = JSON.parse(localStorage.getItem("userData"));
    const email = userData ? userData.email : null;

    if (!token || !email) return postList;

    try {
      const postsWithUrls = await Promise.all(
        postList.map(async (post) => {
          if (!post.filePath) return post;
          
          try {
            const response = await axios.post(
              `https://semester-6-project-backend.onrender.com/api/users/email/${email}/refresh-url`,
              { filePath: post.filePath },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );

            return { ...post, url: response.data.signedUrl };
          } catch (error) {
            console.error("Error refreshing URL:", error);
            return post; // Return original post if refresh fails
          }
        })
      );
      return postsWithUrls;
    } catch (error) {
      console.error("Error refreshing URLs:", error);
      return postList;
    }
  };

  // Fetch user data on mount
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
        // Fetch user details by email
        const userResponse = await axios.get(
          `https://semester-6-project-backend.onrender.com/api/users/email/${email}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        console.log("User data:", userResponse.data);
        setUserName(userResponse.data.name);
        setError(null);

        // Fetch posts for the user
        const postsResponse = await axios.get(
          `https://semester-6-project-backend.onrender.com/api/users/email/${email}/posts`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (postsResponse.data.posts && postsResponse.data.posts.length > 0) {
          const postsWithUrls = await refreshPostUrls(postsResponse.data.posts);
          setPosts(postsWithUrls);
        } else {
          console.log("No posts available for this user.");
        }

        // Fetch followers
        const followersResponse = await axios.get(
          `https://semester-6-project-backend.onrender.com/api/users/email/${email}/all`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        
        console.log("Followers Response", followersResponse);
        const followers = followersResponse.data.data.followers;
        console.log(followers);
        
        const followerIds = followers.map((follower) => follower);
        console.log(followerIds);

        // Fetch posts for each follower
        const fetchFollowersPosts = async () => {
          const promises = followerIds.map(async (userId) => {
            try {
              const userResponse = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/${userId}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                }
              );

              if (userResponse.data && userResponse.data.email) {
                const followerEmail = userResponse.data.email;

                // Fetch posts for the follower using the email
                const followerPostsResponse = await axios.get(
                  `https://semester-6-project-backend.onrender.com/api/users/email/${followerEmail}/posts`,
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  }
                );

                if (followerPostsResponse.data && followerPostsResponse.data.posts) {
                  const postsWithUrls = await refreshPostUrls(followerPostsResponse.data.posts);
                  return postsWithUrls;
                } else {
                  console.log(`No posts found for follower with email: ${followerEmail}`);
                  return [];
                }
              } else {
                console.error(`Error: Email not found for user ID ${userId}`);
                return [];
              }
            } catch (error) {
              console.error(`Error fetching follower's email: ${error}`);
              return [];
            }
          });

          Promise.all(promises)
            .then((results) => {
              const allFollowersPosts = results.flat();
              setFollowersPosts(allFollowersPosts);
            })
            .catch((error) => {
              console.error("Error in Promise.all:", error);
            });
        };
        fetchFollowersPosts();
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
  const handleLike = async (postId) => {
    const token = localStorage.getItem("token");
    const userData = JSON.parse(localStorage.getItem("userData"));
    const email = userData ? userData.email : null;
  
    if (!token || !email) {
      console.error("No token or email found.");
      return;
    }
  
    try {
      // Find the post in either posts or followersPosts
      const allPosts = [...posts, ...followersPosts];
      const post = allPosts.find(p => p.id === postId);
      
      if (!post) {
        console.error("Post not found in either user posts or followers posts");
        return;
      }
  
      // Determine if it's a user post or follower post
      const isFollowerPost = followersPosts.some(p => p.id === postId);
      const postOwnerEmail = isFollowerPost ? post.email : email;
  
      const response = await axios.post(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/like-post`,
        { 
          postId,
          postOwnerEmail // Send the post owner's email
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
  
      // Update the appropriate state
      if (isFollowerPost) {
        setFollowersPosts(prevPosts =>
          prevPosts.map(p =>
            p.id === postId
              ? { 
                  ...p, 
                  likes: response.data.likes, 
                  liked: response.data.liked 
                }
              : p
          )
        );
      } else {
        setPosts(prevPosts =>
          prevPosts.map(p =>
            p.id === postId
              ? { 
                  ...p, 
                  likes: response.data.likes, 
                  liked: response.data.liked 
                }
              : p
          )
        );
      }
    } catch (error) {
      console.error("Error liking post:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
        
        if (error.response.status === 404) {
          alert("The like action couldn't be completed. The post may have been deleted.");
        }
      } else {
        alert("Failed to like post. Please check your connection and try again.");
      }
    }
  };
  const fetchUserProfileImage = async () => {
    console.log("🚀 Fetching user profile image...");

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("currentUserId");

    if (!token || !userId) {
        console.error("❌ No token or userId found.");
        return;
    }

    console.log(`📩 Fetching image for userId: ${userId}`);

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
        setProfilePicture("default-avatar.png");
    }
  };

  useEffect(() => {
    fetchUserProfileImage();
  }, []);

  // Handle adding a comment
  const handleComment = (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId ? { ...post, showComments: !post.showComments } : post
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

      const response = await axios.post(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/add-comment`,
        {
          postId: postId,
          comment: post.newComment,
        }
      );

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

  // Close dropdown when clicking outside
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

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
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

      <div className="dashboard-content">
        <div className="matching-link">
          <Link to="/matching">Find new friends</Link>
        </div>
        <div className="posts-section">
          <h2>My Posts</h2>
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

                <div className="post-actions">
                  <button
                    className="like-btn"
                    onClick={() => handleLike(post.id)}
                    style={{ color: post.liked ? "red" : "black" }}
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

                {post.showComments && (
                  <div className="comment-popup">
                    <div className="comment-popup-content">
                      <h3>Comments</h3>
                      {post.comments &&
                        post.comments.map((comment, index) => (
                          <div key={index} className="comment">
                            <strong>{comment.user}:</strong> {comment.message}
                          </div>
                        ))}
                      <textarea
                        placeholder="Add a comment..."
                        value={post.newComment}
                        onChange={(e) =>
                          handleCommentChange(post.id, e.target.value)
                        }
                      />
                      <button onClick={() => handleAddComment(post.id)}>
                        Post Comment
                      </button>
                      <button onClick={() => handleCloseComments(post.id)}>
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p>No posts available.</p>
          )}
        </div>

        <div className="followers-posts-section">
          <h2>Followers' Posts</h2>
          {Array.isArray(followersPosts) && followersPosts.length > 0 ? (
            followersPosts.map((post) => (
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

                <div className="post-actions">
                  <button
                    className="like-btn"
                    onClick={() => handleLike(post.id)}
                    style={{ color: post.liked ? "red" : "black" }}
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

                {post.showComments && (
                  <div className="comment-popup">
                    <div className="comment-popup-content">
                      <h3>Comments</h3>
                      {post.comments &&
                        post.comments.map((comment, index) => (
                          <div key={index} className="comment">
                            <strong>{comment.user}:</strong> {comment.message}
                          </div>
                        ))}
                      <textarea
                        placeholder="Add a comment..."
                        value={post.newComment}
                        onChange={(e) =>
                          handleCommentChange(post.id, e.target.value)
                        }
                      />
                      <button onClick={() => handleAddComment(post.id)}>
                        Post Comment
                      </button>
                      <button onClick={() => handleCloseComments(post.id)}>
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p>No posts from followers.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default User;