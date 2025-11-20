import React, { useState, useEffect } from "react";
import { Form, Input, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import Spinner from "../components/Spinner";
import axios from "axios";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "../firebase";

// 💡 CRITICAL: This line must be present to load Login.css
import './Login.css';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle email/password login
  const submitHandler = async (values) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const firebaseUser = userCredential.user;

      const response = await axios.post("http://localhost:8000/api/v1/users/login", {
        email: firebaseUser.email,
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || values.email.split("@")[0],
        password: values.password,
      });

      if (response.data.success) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        message.success("Login successful!");
        navigate("/");
      } else {
        message.error("Invalid credentials!");
      }
    } catch (error) {
      console.error("Email Login Error:", error);
      message.error(error.response?.data?.message || "Login failed!");
    } finally {
      setLoading(false);
    }
  };

  // Handle Google Sign-In
  const handleGoogleSignIn = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    try {
      const result = await signInWithPopup(auth, provider);
      const googleUser = result.user;

      const response = await axios.post("http://localhost:8000/api/v1/users/login", {
        name: googleUser.displayName,
        email: googleUser.email,
        uid: googleUser.uid,
      });

      if (response.data.success) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        message.success("Google sign-in successful!");
        navigate("/");
      } else {
        message.error("Google login failed!");
      }
    } catch (error) {
      console.error("Google Login Error:", error);
      message.error(error.message || "Google sign-in failed!");
    } finally {
      setLoading(false);
    }
  };

  // Redirect if already logged in
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      navigate("/");
    }
  }, [navigate]);

  return (
    <div className="login-root">
      {loading && <Spinner />}

      <div className="login-card">
        <div className="login-header">
          <img
            src="/logo192.png"
            alt="Logo"
            className="login-logo"
          />
          
          {/* 💡 NEW: Added Expense Tracker text */}
          <h3 className="muted" style={{ margin: '8px 0 0', fontWeight: 600 }}>
            Expense Tracker
          </h3>
          
          <h1>Login</h1>
          <p className="muted">
            Welcome back! Please login to your account.
          </p>
        </div>

        <Form layout="vertical" onFinish={submitHandler} className="login-form">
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
            <Link to="/register">
              Not a user? <b>Register</b>
            </Link>
            <button
              type="submit"
              className="btn" 
              style={{ minWidth: 100 }}
            >
              Login
            </button>
          </div>
        </Form>

        {/* Google Sign-In Button */}
        <div className="login-footer" style={{ textAlign: "center" }}>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            // Removed inline styles to rely on Login.css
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

export default Login;