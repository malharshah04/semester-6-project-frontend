import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Login from './pages/Login';
import Signup from './pages/Signup';
import User from './pages/User';
import Admin from './pages/Admin';
import ManageReport from './pages/ManageReport';
import Profile from './pages/Profile';
import Activity from './pages/Activity';
import Chatroom from './pages/Chatrooms';
import Courses from './pages/Courses';
import NotFound from './pages/NotFound';
import Matching from './pages/Matching';
import Verified from './pages/Verified'; // ✅ Import Verified Page
import CreatePost from './pages/CreatePost';

// Add this route under User Routes


// Function to check if user is authenticated (Token-Based Authentication)
const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// Function to get user role from localStorage
const getUserRole = () => {
  try {
    const userData = JSON.parse(localStorage.getItem('userData'));
    return userData ? userData.role : null;
  } catch (error) {
    return null;
  }
};

// Protected Route Component (for Authentication & Role-Based Access)
const ProtectedRoute = ({ children, requiredRole }) => {
  const [authStatus, setAuthStatus] = useState({
    isAuthenticated: false,
    userRole: null,
    isLoading: true,
  });

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userRole = getUserRole();

      if (token && userRole) {
        setAuthStatus({ isAuthenticated: true, userRole, isLoading: false });
      } else {
        setAuthStatus({ isAuthenticated: false, userRole: null, isLoading: false });
      }
    };

    checkAuth();
  }, []);

  if (authStatus.isLoading) return <div>Loading...</div>;
  if (!authStatus.isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole && authStatus.userRole !== requiredRole) return <Navigate to="/" replace />;

  return children;
};

function App() {
  return (
    <Routes>
      {/* 🔹 Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/features" element={<Features />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* 🔹 User Routes */}
      <Route
        path="/user"
        element={
          <ProtectedRoute requiredRole="user">
            <User />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute requiredRole="user">
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
  path="/createpost"
  element={
    <ProtectedRoute requiredRole="user">
      <CreatePost />
    </ProtectedRoute>
  }
/>
      <Route
        path="/activity"
        element={
          <ProtectedRoute requiredRole="user">
            <Activity />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chatrooms"
        element={
          <ProtectedRoute requiredRole="user">
            <Chatroom />
          </ProtectedRoute>
        }
      />
      <Route
        path="/courses"
        element={
          <ProtectedRoute requiredRole="user">
            <Courses />
          </ProtectedRoute>
        }
      />
      <Route
        path="/matching"
        element={
          <ProtectedRoute requiredRole="user">
            <Matching />
          </ProtectedRoute>
        }
      />

      {/* 🔹 Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <Admin />
          </ProtectedRoute>
        }
      />
      <Route
        path="/managereport"
        element={
          <ProtectedRoute requiredRole="admin">
            <ManageReport />
          </ProtectedRoute>
        }
      />
      <Route
        path="/verified"
        element={
          <ProtectedRoute requiredRole="admin">
            <Verified /> {/* ✅ Added Verified Page */}
          </ProtectedRoute>
        }
      />

      {/* 🔹 Handle 404 Not Found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    
  );
}

export default App;
