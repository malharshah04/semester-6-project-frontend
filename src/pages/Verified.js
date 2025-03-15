import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import "./Admin.css";

function Verified() {
  const [documents, setDocuments] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const profileRef = useRef(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocuments();

    // Run fetchDocuments every 30 seconds
    const interval = setInterval(fetchDocuments, 30 * 1000);

    // Close dropdown when clicking outside
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("click", handleClickOutside);
    
    return () => {
      document.removeEventListener("click", handleClickOutside);
      clearInterval(interval); // Cleanup interval on unmount
    };
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get("https://semester-6-project-backend.onrender.com/api/admin/fetch-documents");
      if (response.data.success) {
        setDocuments(response.data.documents);
      }
    } catch (error) {
      console.error("❌ Error fetching documents:", error);
    }
  };

  const handleVerify = async (email) => {
    try {
      const response = await axios.post("https://semester-6-project-backend.onrender.com/api/admin/verify-document", { email });

      if (response.data.success) {
        alert("✅ Document Verified!");

        // Remove verified document from the list immediately
        setDocuments((prevDocuments) => prevDocuments.filter((doc) => doc.email !== email));
      }
    } catch (error) {
      console.error("❌ Error verifying document:", error.response?.data || error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    navigate("/login"); // Redirect to login page
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  return (
    <div className="admin-dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-items">
          <Link to="/admin" className="navbar-link">Dashboard</Link>
          <Link to="/managereport" className="navbar-link">Manage Reports</Link>
        </div>

        {/* Admin Profile Dropdown */}
        <div className="profile-section" ref={profileRef} onClick={toggleDropdown}>
          <FaUserCircle className="profile-icon" />
          <span className="admin-name">Admin</span>
          {showDropdown && (
            <div className="dropdown-menu show" ref={dropdownRef}>
              <button onClick={handleLogout} className="dropdown-item">Logout</button>
            </div>
          )}
        </div>
      </nav>

      {/* Header */}
      <header className="welcome-section">
        <h1>Verify User Documents</h1>
      </header>

      {/* Table for Document Verification */}
      <div className="user-list-section">
        <table className="user-table">
          <thead>
            <tr>
              <th>Sr. No</th>
              <th>Email</th>
              <th>Uploaded Date</th>
              <th>Document</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {documents.length > 0 ? (
              documents.map((doc, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{doc.email}</td>
                  <td>{doc.date}</td>
                  <td>
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                      View Document
                    </a>
                  </td>
                  <td>
                    <button className="verify-btn" onClick={() => handleVerify(doc.email)}>
                      Verify
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>No documents found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Verified;
