// src/components/Layout/Layout.jsx

import React from "react";
// Inside src/components/Layout/Layout.jsx
import './Layout.css'; // Add this line!
// ... rest of the imports ...
import { Layout as AntLayout, Button, message } from "antd"; // Use AntDesign components
import { useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import { FaCopyright } from "react-icons/fa"; // For the footer icon

const { Header, Content, Footer } = AntLayout;

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const auth = getAuth();
  const user = auth.currentUser;
  
  // Get display name for "Welcome, User" format
  const username = user?.displayName 
                 || (user?.email ? user.email.split("@")[0] : "User");

  const handleLogout = async () => {
    try {
      await signOut(auth); // Firebase logout
      localStorage.removeItem('user');
      message.success('Logged out successfully!');
      navigate('/login');
    } catch (error) {
      console.error("Logout Error:", error);
      message.error("Logout failed. Please try again.");
    }
  };

  return (
    <AntLayout className="main-layout">
      
      {/* 1. Header Structure for Alignment and Styling */}
      <Header className="app-header">
        <div className="app-logo">Expense Management</div>
        
        {/* Right side alignment (Fixes misalignment) */}
        <div className="user-controls">
            {/* Display "Welcome, Username" */}
            <span className="welcome-message">
                Welcome, {username}
            </span>
            
            {/* Custom Logout Button */}
            <Button 
                type="default" 
                onClick={handleLogout}
                className="header-logout-btn"
            >
                Logout
            </Button>
        </div>
      </Header>
      
      {/* 2. Main Content */}
      <Content className="app-content" style={{ minHeight: '85vh' }}>
        {children}
      </Content>
      
      {/* 3. Footer */}
      <Footer className="app-footer">
        <FaCopyright style={{marginRight: '5px'}}/> DBMS PROJECT
      </Footer>

    </AntLayout>
  );
};

export default Layout;

// src/components/Layout/Header.jsn 