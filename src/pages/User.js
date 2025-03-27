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
  const [followersPosts, setFollowersPosts] = useState([]); // New state for followers' posts
  const dropdownRef = useRef(null);
const [profileData, setProfileData] = useState(null);
const [profilePicture, setProfilePicture] = useState("default-avatar.png");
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
          setPosts(postsResponse.data.posts);
        } else {
          console.log("No posts available for this user.");
        }

        // Fetch followers
        const followersResponse = await axios.get(
          `https://semester-6-project-backend.onrender.com/api/users/email/${email}/all`, // Assuming this endpoint returns followers
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        console.log("Followers Response", followersResponse);
        const followers = followersResponse.data.data.followers;
        console.log(followers);
        // Extract user IDs
        const followerIds = followers.map((follower) => follower); // Since it's already an array of IDs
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

                if (
                  followerPostsResponse.data &&
                  followerPostsResponse.data.posts
                ) {
                  return followerPostsResponse.data.posts;
                } else {
                  console.log(
                    `No posts found for follower with email: ${followerEmail}`
                  );
                  return [];
                }
              } else {
                console.error(
                  `Error: Email not found for user ID ${userId}`
                );
                return [];
              }
            } catch (error) {
              console.error(`Error fetching follower's email: ${error}`);
              return [];
            }
          });

          // Wait for all promises to resolve and then set the state
          Promise.all(promises)
            .then((results) => {
              // Flatten the array of arrays into a single array of posts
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

  // Handle like a post
  const handleLike = async (postId) => {
    const token = localStorage.getItem("token");
    const userData = JSON.parse(localStorage.getItem("userData"));
    const email = userData ? userData.email : null;

    if (!token || !email) {
      console.error("No token or email found.");
      return;
    }

    try {
      await axios.post(
        `https://semester-6-project-backend.onrender.com/api/users/email/${email}/like-post`,
        { postId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Update the posts state to reflect the new like count
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? { ...post, likes: post.likes ? post.likes + 1 : 1 }
            : post
        )
      );
    } catch (error) {
      console.error("Error liking post:", error);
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
    navigate("/login"); // Redirect to login page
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
      </nav>

      {/* Dashboard Content */}
      <div className="dashboard-content">
        {/* Link to Matching Page */}
       

        {/* Posts Section */}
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
                  <iframe
                    src={post.url}
                    className="post-iframe"
                    title="Post Media"
                  ></iframe>
                </div>
                <div className="post-description">{post.description}</div>
                <div className="post-hashtags">{post.hashtags}</div>
                <div className="post-date">
                  {post.timestamp
                    ? new Date(
                        post.timestamp._seconds
                          ? post.timestamp._seconds * 1000
                          : post.timestamp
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

        {/* Followers' Posts Section */}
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
                  <iframe
                    src={post.url}
                    className="post-iframe"
                    title="Post Media"
                  ></iframe>
                </div>
                <div className="post-description">{post.description}</div>
                <div className="post-hashtags">{post.hashtags}</div>
                <div className="post-date">
                  {post.timestamp
                    ? new Date(
                        post.timestamp._seconds
                          ? post.timestamp._seconds * 1000
                          : post.timestamp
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
