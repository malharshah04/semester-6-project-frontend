import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaUserCircle } from 'react-icons/fa';
import './ManageReport.css';

function ManageReports() {
  const [users, setUsers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const dropdownRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData || !userData.isLoggedIn || userData.role !== 'admin') {
      navigate('/login');
    } else {
      fetchUsers();
    }
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("🚨 No token found. Login required.");
        return;
      }

      const response = await axios.get("https://semester-6-project-backend.onrender.com/api/admin", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setUsers(response.data.users);
      } else {
        console.error("❌ API Error:", response.data.message);
      }
    } catch (error) {
      console.error("🚨 Error fetching users:", error.response?.data?.message || error.message);
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("🚨 No token found. User authentication required.");
        return;
      }

      await axios.delete(`https://semester-6-project-backend.onrender.com/api/reports/${userToDelete.userId}`, {  // <-- Fix: Ensure correct API endpoint
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(prevUsers => prevUsers.filter(user => user.userId !== userToDelete.userId));
      setShowSuccessPopup(true);
      setSuccessMessage("✅ Report deleted successfully!");

      setTimeout(() => setShowSuccessPopup(false), 3000);
    } catch (error) {
      console.error("🚨 Error deleting user:", error.response?.data?.message || error.message);
    } finally {
      setShowConfirmDelete(false);
      setUserToDelete(null);
    }
  };

  const handleMarkCompleted = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("🚨 No token found. User authentication required.");
        return;
      }

      const response = await axios.put(`https://semester-6-project-backend.onrender.com/api/reports/${userId}/complete`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setUsers(users.map(user => user.userId === userId ? { ...user, status: "Completed" } : user));
        setShowSuccessPopup(true);
        setSuccessMessage("✅ Report marked as completed!");

        setTimeout(() => setShowSuccessPopup(false), 3000);
      } else {
        console.error("❌ API Error:", response.data.message);
      }
    } catch (error) {
      console.error("🚨 Error updating status:", error.response?.data?.message || error.message);
    }
  };

  const sortTable = (column) => {
    let direction = 'asc';
    if (sortConfig.key === column && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: column, direction });

    const sortedUsers = [...users].sort((a, b) => {
      if (a[column] < b[column]) return direction === 'asc' ? -1 : 1;
      if (a[column] > b[column]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setUsers(sortedUsers);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="admin-dashboard">
      <nav className="navbar">
        <div className="navbar-items">
          <Link to="/admin" className="navbar-link">Dashboard</Link>
          <Link to="/verified" className="navbar-link">Verification Requests</Link>
        </div>
        <div className="profile-section" ref={profileRef} onClick={() => setShowDropdown(!showDropdown)}>
          <FaUserCircle className="profile-icon" />
          <span className="admin-name">Admin</span>
          {showDropdown && (
            <div className="dropdown-menu show" ref={dropdownRef}>
              <button onClick={() => {
                localStorage.removeItem('userData');
                navigate('/login');
              }} className="dropdown-item">Logout</button>
            </div>
          )}
        </div>
      </nav>

      <header className="welcome-section">
        <h1>Manage Reports</h1>
      </header>

      <div className="report-list-section">
        <h2>View Reports:</h2>
        <table className="user-table">
          <thead>
            <tr>
              {['userId', 'name', 'email', 'birthdate', 'report', 'reportDescription', 'reportByUserId', 'status'].map(column => (
                <th key={column} onClick={() => sortTable(column)}>
                  {column.charAt(0).toUpperCase() + column.slice(1)}
                  {sortConfig.key === column ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map(user => (
                <tr key={user.userId}>
                  <td>{user.userId}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.birthdate}</td>
                  <td>{user.report}</td>
                  <td>{user.reportDescription}</td>
                  <td>{user.reportByUserId}</td>
                  <td>{user.status}</td>
                  <td>
                    
                    <button onClick={() => {
                      setUserToDelete(user);
                      setShowConfirmDelete(true);
                    }} className="delete-button">🗑 Delete</button>
                    
                    <button onClick={() => handleMarkCompleted(user.userId)} className="complete-button">Mark as Completed</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center' }}>No reports found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showConfirmDelete && (
        <div className="delete-confirm-popup">
          <p>⚠ Are you sure you want to delete this report?</p>
          <button onClick={handleDelete} className="confirm-button">Yes</button>
          <button onClick={() => setShowConfirmDelete(false)} className="cancel-button">No</button>
        </div>
      )}

      {showSuccessPopup && (
        <div className="success-popup show">
          {successMessage}
        </div>
      )}
    </div>
  );
}

export default ManageReports;
