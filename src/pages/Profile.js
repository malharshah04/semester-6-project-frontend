import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FaUserCircle } from "react-icons/fa";
import "./Profile.css";

function Profile() {
    const isInIframe = window.self !== window.top;
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [progress, setProgress] = useState(0);
    const [followersDetails, setFollowersDetails] = useState([]);
    const [followingDetails, setFollowingDetails] = useState([]);
    const [followRequestsReceived, setFollowRequestsReceived] = useState([]);
    const [followerNames, setFollowerNames] = useState([]);
    const [followingNames, setFollowingNames] = useState([]);
    const [requestUserNames, setRequestUserNames] = useState([]);
    const [selectedHobbies, setSelectedHobbies] = useState([]);
    const [selectedInterests, setSelectedInterests] = useState([]);
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [bio, setBio] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [verificationStatus, setVerificationStatus] = useState(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const [profileDataChanged, setProfileDataChanged] = useState(false);

    const hobbiesList = [
        "Music", "Dancing", "Coding", "Gaming", "Painting", "Photography",
        "Sports", "Cooking", "Traveling", "Reading", "Fitness", "Writing",
        "Cycling", "Swimming", "Meditation", "Acting", "Yoga", "Fishing",
        "Gardening", "Singing", "Technology", "Food Tasting", "Volunteering",
        "Hiking", "Biking", "Origami", "Astrophysics", "Calligraphy",
        "Podcasting", "Archery", "Martial Arts", "Scuba Diving", "Astronomy",
        "Bird Watching", "Woodworking", "Metalworking", "Leathercraft",
        "Car Restoration", "3D Printing", "Chess", "Baking", "Stand-up Comedy",
        "Storytelling", "Videography", "Parkour", "Adventure Sports",
        "Board Games", "Public Speaking", "Vlogging", "Tattoo Art",
        "Graffiti Art", "Home Brewing", "Journaling", "Fashion Designing",
        "Pottery", "Glass Blowing", "Knife Making", "Whittling", "Rock Climbing",
        "Candle Making", "Knitting", "Weaving", "Sculpting", "Acting",
        "Metal Detecting", "RC Vehicles", "Soap Making", "Survival Training",
        "Storm Chasing", "Geocaching", "Cosplaying", "Manga Drawing",
        "Blacksmithing", "Astrophotography", "Fossil Hunting", "Urban Exploration"
    ];
    
    const interestsList = [
        "AI & ML", "Blockchain", "Startups", "Business", "Marketing",
        "Finance", "Psychology", "Self-Development", "Science",
        "Space Exploration", "Health & Nutrition", "Crypto", "Economics",
        "Investing", "Education", "Social Media", "Gaming Industry",
        "Cybersecurity", "Robotics", "Biotechnology", "Neuroscience",
        "Augmented Reality", "Virtual Reality", "Human-Computer Interaction",
        "Philosophy", "Renewable Energy", "Genetic Engineering",
        "Sustainable Development", "Political Science", "Legal Tech",
        "Smart Cities", "Quantum Computing", "Digital Ethics",
        "Behavioral Economics", "Astrobiology", "Climate Change",
        "Futurology", "Space Colonization", "Public Policy", "UX Research",
        "Cognitive Science", "Psychometrics", "Artificial General Intelligence",
        "Metaverse", "Drones and UAVs", "Astroengineering", "Biohacking",
        "Transhumanism", "E-Sports", "Neural Interfaces", "Cryptoeconomics",
        "Green Technology", "Cyber Warfare", "Feminist Economics",
        "Algorithmic Trading", "Gene Therapy", "CRISPR", "Personal Finance",
        "Crowdfunding", "Philanthropy", "Supply Chain Optimization",
        "Material Science", "Alternative Medicine", "Nanotechnology"
    ];
    
    const skillsList = [
        "JavaScript", "React", "Node.js", "Python", "Java", "C++", "SQL",
        "Machine Learning", "Data Analysis", "UI/UX Design", "Project Management",
        "Cloud Computing", "DevOps", "Blockchain Development", "Cybersecurity",
        "TypeScript", "Next.js", "Angular", "Vue.js", "Django", "Flask",
        "FastAPI", "Rust", "Go", "Swift", "Kotlin", "Flutter", "React Native",
        "GraphQL", "PostgreSQL", "MongoDB", "Firebase", "Docker", "Kubernetes",
        "Terraform", "Ansible", "Jenkins", "GitHub Actions", "Power BI",
        "Tableau", "Apache Spark", "Hadoop", "Airflow", "ETL", "Data Warehousing",
        "Computer Vision", "Natural Language Processing", "Reinforcement Learning",
        "TensorFlow", "PyTorch", "Keras", "OpenCV", "Robotics Programming",
        "Embedded Systems", "Internet of Things (IoT)", "Raspberry Pi", "Arduino",
        "Shell Scripting", "Web Scraping", "Networking Protocols",
        "Cryptography", "Penetration Testing", "Digital Forensics",
        "Cloud Security", "Game Development", "Unity", "Unreal Engine",
        "3D Modeling", "Motion Graphics", "Video Editing", "SEO",
        "Social Media Marketing", "Google Ads", "Financial Modeling",
        "Stock Market Analysis", "Risk Management", "Quantum Computing Basics",
        "Automated Testing", "CI/CD Pipelines", "Agile Methodologies",
        "IT Governance", "Performance Optimization", "Serverless Computing",
        "Cyber Risk Assessment", "Digital Marketing Strategy",
        "Hardware Programming", "Reverse Engineering", "Smart Contract Development",
        "Software Architecture", "API Development", "Graph Theory",
        "Mathematical Optimization", "Tensor Calculations", "Microservices Design",
        "Full Stack Development", "Firmware Development", "Edge Computing",
        "WebAssembly", "Computer-Aided Design (CAD)", "Cloud Security Auditing",
        "Ethical Hacking", "Threat Intelligence", "Speech Processing",
        "Bioinformatics", "High-Performance Computing (HPC)", "Parallel Computing",
        "Augmented Analytics", "Predictive Analytics", "Data Engineering",
        "UI Component Libraries", "No-Code/Low-Code Development",
        "Automation Scripting", "Business Intelligence Tools", "Quantum Cryptography",
        "Mobile Security", "Autonomous Systems Development", "Neural Networks",
        "Finite Element Analysis (FEA)", "Digital Twins", "Photogrammetry"
    ];
        
    const [profilePicture, setProfilePicture] = useState("");



    // Fetch user data from the server
    const fetchUserData = async () => {
        const token = localStorage.getItem("token");
        const userDataString = localStorage.getItem("userData");
        const userData = userDataString ? JSON.parse(userDataString) : null;
        const email = userData?.email;

        if (!token || !email) {
            console.error("❌ No token or email found.");
            alert("❌ Please log in again.");
            navigate("/login");
            return;
        }

        try {
            console.log("📩 Fetching user data...");
            const response = await axios.get(`https://semester-6-project-backend.onrender.com/api/users/email/${email}/all`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            const fetchedUser = response.data.data;
            console.log("✅ Fetched User Data:", fetchedUser);

            setUser(fetchedUser);
            setSelectedHobbies(fetchedUser.hobbies || []);
            setSelectedInterests(fetchedUser.interests || []);
            setSelectedSkills(fetchedUser.skills || []);
            setBio(fetchedUser.bio || "");
            setFollowersDetails(fetchedUser.followers || []);
            setFollowingDetails(fetchedUser.following || []);
            setFollowRequestsReceived(fetchedUser.followRequestsReceived || []);

            updateProgress(fetchedUser);
        } catch (error) {
            console.error("❌ Error fetching user data:", error);
            navigate("/login");
        }
    };

    // Fetch user names based on userIds
    const fetchUserNames = async (userIds, setterFunction) => {
        if (userIds && userIds.length > 0) {
            const names = [];
            for (const userId of userIds) {
                console.log(`Fetching name for user ID: ${userId}`);
                try {
                    const token = localStorage.getItem("token");
                    console.log(`Token used for request: ${token}`);
                    const response = await axios.get(`https://semester-6-project-backend.onrender.com/api/users/id/${userId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
    
                    console.log(`Response status: ${response.status}`);
                    console.log(`Response data: ${JSON.stringify(response.data)}`);
    
                    if (response.status === 404) {
                        console.log(`User ${userId} not found`);
                        names.push(`User ${userId} not found`);
                    } else if (response.status === 500) {
                        console.log(`Error fetching user ${userId}`);
                        names.push(`Error fetching user ${userId}`);
                    } else {
                        console.log(`User name found: ${response.data.name}`);
                        names.push(response.data.name);
                    }
                } catch (error) {
                    if (axios.isAxiosError(error)) {
                        if (error.response) {
                            console.error(`Axios error fetching user name: ${error.response.status} - ${error.response.data.message}`);
                            names.push(`Axios error fetching user ${userId}: ${error.response.data.message}`);
                        } else {
                            console.error(`Axios error fetching user name: ${error.message}`);
                            names.push(`Axios error fetching user ${userId}`);
                        }
                    } else {
                        console.error(`Unknown error fetching user name: ${error}`);
                        names.push(`Unknown error fetching user ${userId}`);
                    }
                }
            }
            console.log(`Names array before setting state: ${names}`);
            setterFunction(names);
        } else {
            console.log("No user IDs provided");
            setterFunction([]);
        }
    };
    
    
    

    // Update profile completion progress
    const updateProgress = (userData) => {
        const requiredFields = ["birthdate", "gender", "mobile", "bio", "hobbies", "interests", "skills", "area"];
        let completedFields = requiredFields.filter((field) => {
            if (Array.isArray(userData[field])) {
                return userData[field].length > 0;
            } else {
                return userData[field] && userData[field] !== "";
            }
        }).length;
        setProgress((completedFields / requiredFields.length) * 100);
    };

    // Handle profile update
    const handleUpdateProfile = async () => {
        const token = localStorage.getItem("token");
        const userDataString = localStorage.getItem("userData");
        const userData = userDataString ? JSON.parse(userDataString) : null;
        const email = userData?.email;

        if (!email) {
            console.error("❌ Email is undefined or null.");
            alert("❌ Please log in again.");
            navigate("/login");
            return;
        }

        if (!token) {
            console.error("❌ No token found.");
            alert("❌ No token found. Please log in again.");
            navigate("/login");
            return;
        }

        if (!profileDataChanged) {
            alert("No changes to update.");
            return;
        }

        try {
            console.log("🚀 Sending request to update profile...");

            const updates = {
                birthdate: user.birthdate,
                gender: user.gender,
                mobile: user.mobile,
                bio: bio,
                hobbies: selectedHobbies,
                interests: selectedInterests,
                skills: selectedSkills,
                area: user.area,
            };

            console.log("📤 Payload for Update:", updates);

            const response = await axios.put(
                `https://semester-6-project-backend.onrender.com/api/users/email/${email}`,
                updates,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            console.log("✅ API Response:", response.data);

            if (response.status === 200) {
                alert("✅ Profile updated successfully!");
                setProfileDataChanged(false);
                await fetchUserData();
            }
        } catch (error) {
            console.error("❌ Error updating profile:", error.response?.data || error.message);
            alert("❌ Failed to update profile.");
        }
    };
    
    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        console.log(`📝 Input Changed - ${name}: ${value}`);
        setUser((prevUser) => ({ ...prevUser, [name]: value }));
        setProfileDataChanged(true);
        updateProgress({ ...user, [name]: value });
    };

    // Handle selection changes
    const handleSelection = (field, value, selectedList, setSelectedList) => {
        const updatedList = selectedList.includes(value)
            ? selectedList.filter((item) => item !== value)
            : [...selectedList, value];

        console.log(`📝 Selection Changed - ${field}: ${updatedList}`);
        setSelectedList(updatedList);
        setProfileDataChanged(true);

        const updatedUser = { ...user, [field]: updatedList };
        updateProgress(updatedUser);
    };

    // Handle file change
    const handleFileChange = (event) => {
        const file = event.target.files?.[0]; // Get the first file safely
        if (file) {
            setSelectedFile(file);
            console.log("📦 File selected:", file.name);
        } else {
            console.error("❌ No file selected.");
        }
    };

    // Handle document upload
    const handleUploadDocument = async () => {
        if (!selectedFile) {
            console.error("❌ No file selected.");
            alert("❌ Please select a file to upload.");
            return;
        }
    
        if (selectedFile.type !== "application/pdf") {
            console.error("❌ Invalid file type:", selectedFile.type);
            alert("❌ Only PDF files are allowed.");
            return;
        }
    
        console.log("📤 Uploading File:", selectedFile.name);
    
        // ✅ Convert File to Base64
        const convertToBase64 = (file) => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result.split(",")[1]); // Get only Base64 part
                reader.onerror = (error) => reject(error);
            });
        };
    
        try {
            const base64File = await convertToBase64(selectedFile);
    
            const token = localStorage.getItem("token");
            const userDataString = localStorage.getItem("userData");
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const email = userData?.email;
    
            if (!email) {
                console.error("❌ Email is missing.");
                alert("❌ Email not found! Please log in again.");
                navigate("/login");
                return;
            }
    
            if (!token) {
                console.error("❌ No token found.");
                alert("❌ No token found. Please log in again.");
                navigate("/login");
                return;
            }
    
            // ✅ Send JSON payload instead of FormData
            const requestBody = {
                file: base64File,
                fileName: selectedFile.name,
            };
    
            console.log("📄 Sending JSON Payload:", requestBody);
    
            console.log(`🚀 Sending request to upload document for ${email}...`);
    
            const response = await axios.post(
                `https://semester-6-project-backend.onrender.com/api/users/email/${email}/upload`,
                requestBody,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );
    
            console.log("✅ Upload Success:", response.data);
            alert("✅ Document uploaded successfully!");
    
            setSelectedFile(null);
        } catch (error) {
            console.error("❌ Error uploading document:", error.response?.data || error.message);
            alert("❌ Failed to upload document.");
        }
    };
    
    // Handle removing a follower
    const handleRemoveFollower = async (followerId) => {
        const token = localStorage.getItem("token");
        const userDataString = localStorage.getItem("userData");
        const userData = userDataString ? JSON.parse(userDataString) : null;
        const email = userData?.email;
    
        if (!email) {
            console.error("❌ Email is undefined or null.");
            alert("❌ Email not found! Please log in again.");
            navigate("/login");
            return;
        }
    
        if (!token) {
            console.error("❌ No token found.");
            alert("❌ No token found. Please log in again.");
            navigate("/login");
            return;
        }
    
        try {
            console.log(`🚀 Removing follower with ID: ${followerId} for user: ${email}...`);
    
            const response = await axios.post(
                `https://semester-6-project-backend.onrender.com/api/users/remove-follower`,
                {
                    userEmail: email,
                    followerId: followerId,  // 🔥 Fix: Use "followerId" instead of "otherUserId"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
    
            console.log("✅ Follower removed:", response.data);
            alert("✅ Follower removed successfully!");
    
            await fetchUserData(); // Refresh user data after removal
        } catch (error) {
            console.error("❌ Error removing follower:", error.response?.data || error.message);
            alert("❌ Failed to remove follower.");
        }
    };
    
    

// Handle removing a following
const handleRemoveFollowing = async (followingId) => {
    const token = localStorage.getItem("token");
    const userDataString = localStorage.getItem("userData");
    const userData = userDataString ? JSON.parse(userDataString) : null;
    const email = userData?.email;

    if (!email) {
        console.error("❌ Email is undefined or null.");
        alert("❌ Email not found! Please log in again.");
        navigate("/login");
        return;
    }

    if (!token) {
        console.error("❌ No token found.");
        alert("❌ No token found. Please log in again.");
        navigate("/login");
        return;
    }

    try {
        console.log(`🚀 Removing following with ID: ${followingId}...`);

        const response = await axios.post(
            `https://semester-6-project-backend.onrender.com/api/users/remove-following`,
            {
                userEmail: email,
                followingId: followingId,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        console.log("✅ Following removed:", response.data);
        alert("✅ Following removed successfully!");

        await fetchUserData();
    } catch (error) {
        console.error("❌ Error removing following:", error.response?.data || error.message);
        alert("❌ Failed to remove following.");
    }
};

// Handle removing a follow request
const handleRemoveFollowRequest = async (requesterId) => {
    const token = localStorage.getItem("token");
    const userDataString = localStorage.getItem("userData");
    const userData = userDataString ? JSON.parse(userDataString) : null;
    const email = userData?.email;

    if (!email) {
        console.error("❌ Email is undefined or null.");
        alert("❌ Email not found! Please log in again.");
        navigate("/login");
        return;
    }

    if (!token) {
        console.error("❌ No token found.");
        alert("❌ No token found. Please log in again.");
        navigate("/login");
        return;
    }

    try {
        console.log(`🚀 Removing follow request from user ID: ${requesterId}...`);

        const response = await axios.post(
            `https://semester-6-project-backend.onrender.com/api/users/remove-follow-request`,
            {
                userEmail: email,
                requesterId: requesterId,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        console.log("✅ Follow request removed:", response.data);
        alert("✅ Follow request removed successfully!");

        await fetchUserData();
    } catch (error) {
        console.error("❌ Error removing follow request:", error.response?.data || error.message);
        alert("❌ Failed to remove follow request.");
    }
};  
      
    
    
 
    // Handle accepting follow requests
    const handleAcceptRequest = async (requesterId) => {
        const token = localStorage.getItem("token");
        const userDataString = localStorage.getItem("userData");
        const userData = userDataString ? JSON.parse(userDataString) : null;
        const userEmail = userData?.email;

        if (!userEmail) {
            console.error("❌ Email is undefined or null.");
            alert("❌ Email not found! Please log in again.");
            navigate("/login");
            return;
        }

        if (!token) {
            console.error("❌ No token found.");
            alert("❌ No token found. Please log in again.");
            navigate("/login");
            return;
        }

        try {
            console.log(`🚀 Accepting follow request from user ID: ${requesterId}...`);

            const response = await axios.post(
                `https://semester-6-project-backend.onrender.com/api/users/accept-follow-request`,
                {
                    userEmail: userEmail,
                    requesterId: requesterId,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("✅ Follow request accepted:", response.data);
            alert("✅ Follow request accepted successfully!");

            await fetchUserData();
        } catch (error) {
            console.error("❌ Error accepting follow request:", error.response?.data || error.message);
            alert("❌ Failed to accept follow request.");
        }
    };

    // Handle logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/login");
    };

    const handleUploadImage = async () => {
        if (!selectedImage) {
            console.error("❌ No image selected.");
            alert("❌ Please select an image to upload.");
            return;
        }

        // Convert image to Base64
        const convertToBase64 = (file) => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result.split(",")[1]); // Get only Base64 part
                reader.onerror = (error) => reject(error);
            });
        };

        try {
            const base64Image = await convertToBase64(selectedImage);

            const token = localStorage.getItem("token");
            const userDataString = localStorage.getItem("userData");
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const email = userData?.email;

            if (!email) {
                console.error("❌ Email is missing.");
                alert("❌ Email not found! Please log in again.");
                navigate("/login");
                return;
            }

            if (!token) {
                console.error("❌ No token found.");
                alert("❌ No token found. Please log in again.");
                navigate("/login");
                return;
            }

            const requestBody = {
                file: base64Image,
                fileName: selectedImage.name,
            };

            console.log("📄 Sending JSON Payload:", requestBody);

            console.log(`🚀 Sending request to upload image for ${email}...`);

            const response = await axios.post(
                `https://semester-6-project-backend.onrender.com/api/users/email/${email}/upload-image`,
                requestBody,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log("✅ Upload Success:", response.data);
            alert("✅ Image uploaded successfully!");

            setSelectedImage(null);
        } catch (error) {
            console.error("❌ Error uploading image:", error.response?.data || error.message);
            alert("❌ Failed to upload image.");
        }
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0]; // Get the first file safely
        if (file && (file.type === "image/jpeg" || file.type === "image/png" || file.type === "image/gif")) {
            setSelectedImage(file);
            console.log("📸 Image selected:", file.name);
        } else {
            console.error("❌ Invalid image type:", file?.type);
            alert("❌ Only JPEG, PNG, and GIF images are allowed.");
        }
    };
    const fetchProfilePicture = async () => {
        try {
          const userData = JSON.parse(localStorage.getItem("userData"));
          const email = userData?.email;
    
          if (!email) {
            console.error("❌ No email found in local storage.");
            return;
          }
    
          const response = await axios.get(`https://semester-6-project-backend.onrender.com/api/users/email/${email}/get-profile-picture`);
          
          if (response.data.success) {
            setProfilePicture(response.data.fileUrl);
          } else {
            setProfilePicture("https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png");
          }
        } catch (error) {
          console.error("❌ Error fetching signed URL:", error);
          setProfilePicture("https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png");
        }
      };
    
      
    // Check verification status
    const checkVerificationStatus = async () => {
        const token = localStorage.getItem("token");
        const userDataString = localStorage.getItem("userData");
        const userData = userDataString ? JSON.parse(userDataString) : null;
        const email = userData?.email;

        if (!email) {
            console.error("❌ Email is undefined or null.");
            alert("❌ Email not found! Please log in again.");
            navigate("/login");
            return;
        }

        if (!token) {
            console.error("❌ No token found.");
            alert("❌ No token found. Please log in again.");
            navigate("/login");
            return;
        }

        try {
            console.log("📩 Fetching verification status...");
            const response = await axios.get(
                `https://semester-6-project-backend.onrender.com/api/users/verification-status/${email}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            console.log("✅ Verification Status Response:", response.data);

            const status = response.data.isVerified;
            console.log("Verification Status:", status);
            setVerificationStatus(status);
        } catch (error) {
            console.error("❌ Error fetching verification status:", error.response?.data || error.message);
            setVerificationStatus("Error");
        }
    };

    // Fetch user data and verification status on component mount
    useEffect(() => {
        fetchUserData();
        fetchProfilePicture(); // Initial fetch
        checkVerificationStatus();
    }, [navigate]);

    // Fetch user names for followers, following, and follow requests
    useEffect(() => {
        if (followersDetails && followersDetails.length > 0) {
            fetchUserNames(followersDetails, setFollowerNames);
        }
        if (followingDetails && followingDetails.length > 0) {
            fetchUserNames(followingDetails, setFollowingNames);
        }
        if (followRequestsReceived && followRequestsReceived.length > 0) {
            fetchUserNames(followRequestsReceived, setRequestUserNames);
        }
    }, [followersDetails, followingDetails, followRequestsReceived]);

    return (
        <div className="profile-container">
            
            {!isInIframe && <nav className="navbar">
                <Link to="/user" className="navbar-logo">User Dashboard</Link>
                <div className="nav-links">
                    
                    <Link to="/chatrooms" className="nav-item">Chatrooms</Link>
                    <Link to="/courses" className="nav-item">Courses</Link>
                   
                    <Link to="/createpost" className="nav-item">Create/Manage</Link>
                    <Link to="/matching" className="nav-item">Matchmaking</Link>
                    <Link to="/alumni" className="nav-item">Alumni</Link>
                    <div className="profile-section navbar-link">
    <img 
        src={user?.profilePicture || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} 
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
        {user?.name} | Logout
    </button>
</div>
                </div>
                </nav>}

            <div className="profile-content">
                <div className="profile-details">
                    <h2>Profile</h2>
                    <p></p>
                    <p></p>
                    <img src={user?.profilePicture || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} alt="Profile" className="profile-pic" />
                    <div className="social-counts">
                        <p>Followers: {followersDetails.length}</p>
                        <p>Following: {followingDetails.length}</p>
                        <p>Requests: {followRequestsReceived.length}</p>
                    </div>
                    {/* Social Tables */}
                   
<div className="social-tables">
    <h3>Followers</h3>
    {followersDetails && followersDetails.length > 0 ? (
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                {followerNames.map((name, index) => (
                    <tr key={followersDetails[index]}>
                        <td>{name}</td>
                        <td>
                            <button
                                className="remove-button"
                                onClick={() => handleRemoveFollower(followersDetails[index])}
                            >
                                Remove
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    ) : (
        <p>No followers.</p>
    )}

    <h3>Following</h3>
    {followingDetails && followingDetails.length > 0 ? (
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                {followingNames.map((name, index) => (
                    <tr key={followingDetails[index]}>
                        <td>{name}</td>
                        <td>
                            <button
                                className="remove-button"
                                onClick={() => handleRemoveFollowing(followingDetails[index])}
                            >
                                Remove
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    ) : (
        <p>No following.</p>
    )}

    <h3>Follow Requests</h3>
    {followRequestsReceived && followRequestsReceived.length > 0 ? (
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                {requestUserNames.map((name, index) => (
                    <tr key={followRequestsReceived[index]}>
                        <td>{name}</td>
                        <td>
                            <button
                                className="accept-button"
                                onClick={() => handleAcceptRequest(followRequestsReceived[index])}
                            >
                                Accept
                            </button>
                            <button
                                className="remove-button"
                                onClick={() => handleRemoveFollowRequest(followRequestsReceived[index])}
                            >
                                Remove
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    ) : (
        <p>No follow requests received.</p>
    )}
</div>
                    <h2>Bio: {bio || "Not provided"}</h2>
                    <h2>Interests: {selectedInterests.join(", ") || "Not provided"}</h2>
                    <h2>Hobbies: {selectedHobbies.join(", ") || "Not provided"}</h2>
                    <h2>Skills: {selectedSkills.join(", ") || "Not provided"}</h2>
                    <h2>Area: {user?.area || "Not provided"}</h2>
                </div>

                <div className="update-profile">
                    <h1>Update Profile</h1>
<p></p><h3></h3>
                    <div className="progress-container">
                        <h3>Profile Completion</h3>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${progress}%` }}>
                                <span>{Math.round(progress)}%</span>
                            </div>
                        </div>
                    </div>

                    <div className="profile-fields">
                        <label>Birthdate:</label>
                        <input
                            type="date"
                            name="birthdate"
                            onChange={handleInputChange}
                            value={user?.birthdate || ""}
                        />

                        <label>Gender:</label>
                        <select
                            name="gender"
                            onChange={handleInputChange}
                            value={user?.gender || ""}
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>

                        <label>Mobile Number:</label>
                        <input
                            type="text"
                            name="mobile"
                            onChange={handleInputChange}
                            value={user?.mobile || ""}
                        />

                        <label>Area:</label>
                        <input
                            type="text"
                            name="area"
                            onChange={handleInputChange}
                            value={user?.area || ""}
                        />

                        <label>Bio:</label>
                        <textarea
                            value={bio}
                            onChange={(e) => {
                                setBio(e.target.value);
                                setProfileDataChanged(true);
                                const updatedUser = { ...user, bio: e.target.value };
                                updateProgress(updatedUser);
                            }}
                        />

                        <label>Hobbies:</label>
                        <div className="hobby-list">
                            {hobbiesList.map((hobby) => (
                                <button
                                    key={hobby}
                                    className={selectedHobbies.includes(hobby) ? "selected" : ""}
                                    onClick={() => {
                                        handleSelection("hobbies", hobby, selectedHobbies, setSelectedHobbies);
                                    }}
                                >
                                    {hobby}
                                </button>
                            ))}
                        </div>

                        <label>Interests:</label>
                        <div className="hobby-list">
                            {interestsList.map((interest) => (
                                <button
                                    key={interest}
                                    className={selectedInterests.includes(interest) ? "selected" : ""}
                                    onClick={() => {
                                        handleSelection("interests", interest, selectedInterests, setSelectedInterests);
                                    }}
                                >
                                    {interest}
                                </button>
                            ))}
                        </div>

                        <label>Skills:</label>
                        <div className="hobby-list">
                            {skillsList.map((skill) => (
                                <button
                                    key={skill}
                                    className={selectedSkills.includes(skill) ? "selected" : ""}
                                    onClick={() => {
                                        handleSelection("skills", skill, selectedSkills, setSelectedSkills);
                                    }}
                                >
                                    {skill}
                                </button>
                            ))}
                        </div>

                        <button className="update-button" onClick={handleUpdateProfile}>Update Profile</button>
                    </div>

                    <div className="file-upload-section">
                        <label>Upload Document (PDF only):</label>
                        <input
                            type="file"
                            accept="application/pdf"
                            onChange={handleFileChange}
                        />
                        <button className="upload-button" onClick={handleUploadDocument} disabled={!selectedFile}>
                            Upload
                        </button>
                    </div>
                    <div className="file-upload-section">
                <input type="file" onChange={handleImageChange} accept="image/jpeg, image/png, image/gif" />
                <button className="upload-button" onClick={handleUploadImage}>Upload Image</button>
            </div>
                    <div className="verification-section">
                        <h3>Verification Status:</h3>
                        {verificationStatus === null ? (
                            <p>Checking...</p>
                        ) : verificationStatus === "Error" ? (
                            <p>Error fetching verification status.</p>
                        ) : verificationStatus ? (
                            <p>Verified</p>
                        ) : (
                            <p>Not Verified</p>
                        )}
                        <button className="verification-button" onClick={checkVerificationStatus}>Check Verification Status</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
    
export default Profile;