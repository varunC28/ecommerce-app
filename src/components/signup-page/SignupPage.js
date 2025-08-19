import React, { useState, useEffect } from "react";
import "./SignupPage.css";

import LockIcon from "@mui/icons-material/Lock";
import { Link, useNavigate } from "react-router-dom";
import { apiConfig } from "../../config";

function SignUpPage() {
  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    pwd: "",
    conpwd: "",
    contact: "",
  });
  const [isAdmin, setIsAdmin] = useState(false);
  const [logged, setLogged] = useState(0);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();
  const ecommerceurl = apiConfig.apiBaseUrl + "/auth";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  const validateForm = () => {
    const newErrors = {};
    if (formData.fname.trim() === "") {
      newErrors.fname = "First name is required.";
    }
    if (formData.lname.trim() === "") {
      newErrors.lname = "Last name is required.";
    }
    if (formData.email.trim() === "") {
      newErrors.email = "Email is required.";
    } else if (!validateEmail(formData.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }
    if (formData.pwd.trim() === "") {
      newErrors.pwd = "Password is required.";
    } else {
      var passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/;
      if (!passwordRegex.test(formData.pwd.trim())) {
        newErrors.pwd = "Password must be at least 8 characters, include an uppercase letter, a number, and a special character.";
      }
    }
    if (formData.conpwd.trim() === "") {
      newErrors.conpwd = "Confirm password is required.";
    } else if (formData.conpwd.trim() !== formData.pwd.trim()) {
      newErrors.conpwd = "Passwords do not match.";
    }
    if (formData.contact.trim() === "" || formData.contact.trim().length !== 10) {
      newErrors.contact = "Contact number must be 10 digits.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch(ecommerceurl + "/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.pwd,
          firstName: formData.fname,
          lastName: formData.lname,
          contactNumber: formData.contact,
          role: isAdmin ? ["admin"] : ["USER"],
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Signup failed");
      }
      const data = await response.json();
      setLogged(1);
      // Reset retry count on successful signup
      setRetryCount(0);
    } catch (error) {
      setIsLoading(false);
      
      if (error.name === 'AbortError') {
        // Timeout error
        const shouldRetry = retryCount < 2 && confirm(
          `Signup request timed out. This might be due to slow server response. Would you like to retry? (Attempt ${retryCount + 1}/3)`
        );
        
        if (shouldRetry) {
          setRetryCount(prev => prev + 1);
          setTimeout(() => handleSignUp(), 1000); // Retry after 1 second
          return;
        } else {
          alert("Signup failed due to timeout. Please check your internet connection and try again later.");
        }
      } else {
        // Other errors
        alert(error.message || "Failed to sign up, please try again");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (logged === 1) navigate("/login");
  }, [logged, navigate]);

  return (
    <div className="signup-container">
      <div className="logo-container">
        <LockIcon className="lock-logo" />
        <h2>Sign Up</h2>
      </div>

      <form>
        <div className="form-container">
          <input
            type="text"
            name="fname"
            placeholder="First Name *"
            autoComplete="username"
            required
            value={formData.fname}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.fname && <div className="error-message">{errors.fname}</div>}
          <input
            type="text"
            name="lname"
            placeholder="Last Name *"
            autoComplete="username"
            required
            value={formData.lname}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.lname && <div className="error-message">{errors.lname}</div>}
          <input
            type="email"
            name="email"
            placeholder="Email Address *"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.email && <div className="error-message">{errors.email}</div>}
          <input
            type="password"
            name="pwd"
            placeholder="Password *"
            autoComplete="new-password"
            required
            value={formData.pwd}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.pwd && <div className="error-message">{errors.pwd}</div>}
          <input
            type="password"
            name="conpwd"
            placeholder="Confirm Password *"
            autoComplete="new-password"
            value={formData.conpwd}
            onChange={handleChange}
            required
            disabled={isLoading}
          />
          {errors.conpwd && <div className="error-message">{errors.conpwd}</div>}
          <input
            type="number"
            name="contact"
            placeholder="Contact Number *"
            autoComplete="text"
            value={formData.contact}
            onChange={handleChange}
            required
            disabled={isLoading}
          />
          {errors.contact && <div className="error-message">{errors.contact}</div>}

          {/* Removed admin checkbox and label */}

          <button 
            type="button" 
            onClick={handleSignUp}
            disabled={isLoading}
            style={{ 
              opacity: isLoading ? 0.7 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? "SIGNING UP..." : "SIGN UP"}
          </button>
          {isLoading && (
            <div style={{ 
              fontSize: '12px', 
              color: '#666', 
              marginTop: '10px',
              textAlign: 'center' 
            }}>
              Please wait, this may take a few seconds...
            </div>
          )}
          <Link to="/login" id="login-link" style={{ pointerEvents: isLoading ? 'none' : 'auto' }}>
            Already have an account? Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}

export default SignUpPage;
