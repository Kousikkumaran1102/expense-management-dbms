import React, { useState, useEffect } from "react";
import { Form, Input, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../firebase";
import Spinner from "../components/Spinner";
import axios from "axios";

// 💡 CRITICAL: Import the shared Login.css file for styling
import './Login.css';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Email/Password Registration
  const submitHandler = async (values) => {
    setLoading(true);
    try {
      // 1. Register with Firebase
      await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );

      // 2. Call backend to insert user details (or link to Firebase UID)
      await axios.post("http://localhost:8000/api/v1/users/register", {
        name: values.name,
        email: values.email,
        password: values.password, 
      });

      message.success("Registration Successful! Please login.");
      setLoading(false);
      navigate("/login");
    } catch (error) {
      setLoading(false);
      message.error(error.message || "Something went wrong during registration");
    }
  };

  // Google sign-in handler
  const handleGoogleSignIn = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);

      // Save Google user in backend
      await axios.post("http://localhost:8000/api/v1/users/register", {
        name: result.user.displayName || "Google User",
        email: result.user.email,
        password: result.user.uid, // Using UID as placeholder password
      });

      setLoading(false);
      message.success("Google sign-in successful!");
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: result.user.email,
          uid: result.user.uid,
        })
      );
      navigate("/");
    } catch (error) {
      setLoading(false);
      message.error(error.message || "Google sign-in failed");
    }
  };

  // Prevent already logged-in user from seeing register page
  useEffect(() => {
    if (localStorage.getItem("user")) {
      navigate("/");
    }
  }, [navigate]);

  return (
    // 1. Use .login-root class for the dark background and layout
    <div className="login-root">
      {loading && <Spinner />}
      
      {/* 2. Use .login-card class for the glassmorphic container */}
      <div className="login-card">
        <div className="login-header">
          <img 
            src="/logo192.png" 
            alt="Logo" 
            className="login-logo"
          />
          
          {/* Added Expense Tracker title */}
          <h3 className="muted" style={{ margin: '8px 0 0', fontWeight: 600 }}>
            Expense Tracker
          </h3>
          
          <h1>Register</h1>
          <p className="muted">Create your account to get started.</p>
        </div>
        
        {/* Use .login-form class for form inputs */}
        <Form layout="vertical" onFinish={submitHandler} className="login-form">
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: "Please enter your name!" }]}
          >
            <Input size="large" placeholder="Enter your name" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, message: "Please enter your email!" }]}
          >
            <Input type="email" size="large" placeholder="Enter your email" />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please enter your password!" }]}
          >
            <Input.Password size="large" placeholder="Enter your password" />
          </Form.Item>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 16,
            }}
          >
            <Link to="/login">
              Already registered? <b>Login</b>
            </Link>
            {/* Use the custom .btn class for styling */}
            <button type="submit" className="btn" style={{ minWidth: 100 }}>
              Register
            </button>
          </div>
        </Form>
       
       {/* 3. Use .login-footer for Google button styling */}
       <div className="login-footer" style={{ textAlign: "center" }}>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            // Removed all inline styles to use the CSS rules
          >
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Logo_2013_Google.png" 
              alt="Google" 
              style={{ width: 20 }} 
            />
            Sign in with Google
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;