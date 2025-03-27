import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigates, useLocation } from 'react-router-dom';
import LoadingScreen from './pages/LoadingScreen';
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Login from './pages/Login';
import Signup from './pages/Signup';
import User from './pages/User';
import Admin from './pages/Admin';
import ManageReport from './pages/ManageReport';
import Profile from './pages/Profile';
import Chatroom from './pages/Chatrooms';
import Courses from './pages/Courses';
import NotFound from './pages/NotFound';
import Matching from './pages/Matching';
import Verified from './pages/Verified';
import CreatePost from './pages/CreatePost';
import Alumni from "./pages/Alumni";
function App() {
  const location = useLocation();
  const [showLoading, setShowLoading] = useState(false);

  useEffect(() => {
    const fromImageClick = sessionStorage.getItem('playedFromImage');
    const hasVisited = sessionStorage.getItem('hasVisited');

    if (location.pathname === '/loading' && !fromImageClick) {
      sessionStorage.removeItem('hasVisited'); // Allow re-accessing loading screen via hyperlink
      setShowLoading(true);
      setTimeout(() => {
        setShowLoading(false);
        window.location.href = '/';
      }, 4000);
    } else if (!hasVisited && location.pathname === '/') {
      setShowLoading(true);
      setTimeout(() => {
        setShowLoading(false);
        sessionStorage.setItem('hasVisited', 'true');
      }, 2000);
    }
  }, [location.pathname]);

  return (
    <Routes>
      {showLoading ? (
        <Route path="*" element={<LoadingScreen />} />
      ) : (
        <>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/loading" element={<LoadingScreen />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* User Routes */}
          <Route path="/user" element={<User />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/createpost" element={<CreatePost />} />
          <Route path="/chatrooms" element={<Chatroom />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/matching" element={<Matching />} />
          <Route path='/alumni' element={<Alumni/>}/>

          {/* Admin Routes */}
          <Route path="/admin" element={<Admin />} />
          <Route path="/managereport" element={<ManageReport />} />
          <Route path="/verified" element={<Verified />} />

          {/* 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </>
      )}
    </Routes>
  );
}

export default App;
