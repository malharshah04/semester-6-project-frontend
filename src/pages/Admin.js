import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaUserCircle } from 'react-icons/fa';
import io from 'socket.io-client';
import './Admin.css'; // Import the separate CSS file

const socket = io('https://semester-6-project-backend.onrender.com/');

function Admin() {
  const [users, setUsers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const dropdownRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const dropdown = document.querySelector('.dropdown-menu');
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData || !userData.isLoggedIn) {
      navigate('/login');
    } else {
      fetchUsers();
    }

    const handleClickOutside = (event) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        profileRef.current && !profileRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [navigate]);

  useEffect(() => {
    socket.on('userListUpdate', () => {
      fetchUsers();
    });

    return () => {
      socket.off('userListUpdate');
    };
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token"); // Retrieve token from storage
      if (!token) {
        console.error("🚨 No token found. Login required.");
        return;
      }
  
      const response = await axios.get("https://semester-6-project-backend.onrender.com/api/admin", {
        headers: { Authorization: `Bearer ${token}` },
      });
  
      console.log("✅ API Response:", response.data); // Debugging
  
      if (response.data.success) {
        setUsers(response.data.users);
      } else {
        console.error("❌ API Error:", response.data.message);
      }
    } catch (error) {
      console.error(
        "🚨 Error fetching users:",
        error.response?.data?.message || error.message
      );
    }
  };
  document.addEventListener('DOMContentLoaded', function () {
    // Move dropdown to body to ensure it's not constrained by parent elements
    const dropdown = document.querySelector('.dropdown-menu');
    if (dropdown) {
        document.body.appendChild(dropdown);
    }

    // Toggle dropdown
    const profileSection = document.querySelector('.profile-section');
    if (profileSection && dropdown) {
        profileSection.addEventListener('click', function (e) {
            e.stopPropagation();
            dropdown.classList.toggle('show');

            // Position dropdown relative to profile section
            const rect = profileSection.getBoundingClientRect();
            dropdown.style.top = (rect.bottom + 10) + 'px';
            dropdown.style.right = (window.innerWidth - rect.right) + 'px';
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', function () {
        if (dropdown) {
            dropdown.classList.remove('show');
        }
    });
});

  const handleLogout = () => {
    localStorage.removeItem('userData');
    sessionStorage.removeItem('userData');
    navigate('/login');
  };

  const toggleDropdown = () => {
    setShowDropdown(prevState => !prevState);
  };

  const sortTable = (column) => {
    let direction = 'asc';
    if (sortConfig.key === column && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: column, direction });

    const sortedUsers = [...users].sort((a, b) => {
      if (a[column] < b[column]) {
        return direction === 'asc' ? -1 : 1;
      }
      if (a[column] > b[column]) {
        return direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    setUsers(sortedUsers);
  };

  return (
    <div className="admin-dashboard">
   <nav className="navbar">
  <div className="navbar-items">
    <Link to="/admin" className="navbar-link">Dashboard</Link>
    <Link to="/managereport" className="navbar-link">Manage Reports</Link>
    <Link to="/verified" className="navbar-link">Verification Requests</Link>
  </div>
  <div className="profile-section navbar-link">
    <FaUserCircle className="profile-icon" />
   
    <button className="navbar-link logout-button" onClick={handleLogout}> Admin | Logout</button>
  </div>
</nav>


      <header className="welcome-section">
        <h1>Welcome, Admin!</h1>
      </header>

      <div className="user-list-section">
        <h2>View Users</h2>
        <table className="user-table">
          <thead>
            <tr>
              <th onClick={() => sortTable('userId')}>User ID {sortConfig.key === 'userId' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => sortTable('name')}>Name {sortConfig.key === 'name' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => sortTable('email')}>Email {sortConfig.key === 'email' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => sortTable('birthdate')}>Birthdate {sortConfig.key === 'birthdate' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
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
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center' }}>No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Admin;
