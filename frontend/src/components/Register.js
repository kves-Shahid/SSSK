import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/authService';

const Register = () => {
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({
    user_name: '',
    email: '',
    password: '',
    f_name: '',
    l_name: '',
    phone_no: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setFormData({
      ...formData,
      f_name: '',
      l_name: '',
      phone_no: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const payload = { ...formData, role };
      
      // 1. This hits your backend. The backend saves the user AND sends the email.
      await registerUser(payload);
      
      // 2. Alert the user
      alert(`Registration successful! Please check your email for the verification code.`);
      
      // 3. NEW: Redirect to the OTP page. 
      // We pass the email and role in the 'state' so VerifyOTP.js knows who is verifying!
      navigate('/verify-otp', { state: { email: formData.email, role: role } });
      
    } catch (err) {
      console.error('Registration failed:', err);
      alert(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card shadow-lg border-0 rounded-3">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                       style={{ width: '60px', height: '60px' }}>
                    <i className="bi bi-person-plus text-white fs-3"></i>
                  </div>
                  <h2 className="fw-bold text-dark">Create an Account</h2>
                  <p className="text-muted">Join our learning platform today</p>
                </div>

                <form onSubmit={handleSubmit}>
                  {/* Role Selection */}
                  <div className="mb-4">
                    <label htmlFor="role" className="form-label fw-semibold">Register as</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-person-badge text-muted"></i>
                      </span>
                      <select
                        className="form-select border-start-0"
                        id="role"
                        value={role}
                        onChange={handleRoleChange}
                      >
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>

                  {/* Core Fields (All Roles) */}
                  <div className="mb-3">
                    <label htmlFor="user_name" className="form-label fw-semibold">Username</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-person text-muted"></i>
                      </span>
                      <input 
                        type="text" 
                        className="form-control border-start-0" 
                        id="user_name" 
                        placeholder="Choose a username"
                        value={formData.user_name} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="email" className="form-label fw-semibold">Email Address</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-envelope text-muted"></i>
                      </span>
                      <input 
                        type="email" 
                        className="form-control border-start-0" 
                        id="email" 
                        placeholder="Enter your email"
                        value={formData.email} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="password" className="form-label fw-semibold">Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-lock text-muted"></i>
                      </span>
                      <input 
                        type="password" 
                        className="form-control border-start-0" 
                        id="password" 
                        placeholder="Create a password"
                        value={formData.password} 
                        onChange={handleChange} 
                        required 
                      />
                    </div>
                  </div>

                  {/* Dynamic Fields: Students & Instructors need First/Last Name */}
                  {role !== 'admin' && (
                    <div className="row mb-3">
                      <div className="col-md-6 mb-3 mb-md-0">
                        <label htmlFor="f_name" className="form-label fw-semibold">First Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          id="f_name" 
                          placeholder="First Name"
                          value={formData.f_name} 
                          onChange={handleChange} 
                          required={role !== 'admin'} 
                        />
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="l_name" className="form-label fw-semibold">Last Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          id="l_name" 
                          placeholder="Last Name"
                          value={formData.l_name} 
                          onChange={handleChange} 
                          required={role !== 'admin'} 
                        />
                      </div>
                    </div>
                  )}

                  {/* Dynamic Fields: Only Students need Phone Number */}
                  {role === 'student' && (
                    <div className="mb-4">
                      <label htmlFor="phone_no" className="form-label fw-semibold">Phone Number</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                          <i className="bi bi-telephone text-muted"></i>
                        </span>
                        <input 
                          type="tel" 
                          className="form-control border-start-0" 
                          id="phone_no" 
                          placeholder="e.g., +1234567890"
                          value={formData.phone_no} 
                          onChange={handleChange} 
                          required={role === 'student'} 
                        />
                      </div>
                    </div>
                  )}

                  <div className="d-grid mt-4 mb-3">
                    <button 
                      type="submit" 
                      className="btn btn-primary btn-lg fw-semibold py-2" 
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Registering...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-person-check me-2"></i>
                          Create Account
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-center">
                    <p className="text-muted mb-0">
                      Already have an account?{' '}
                      <Link to="/login" className="text-primary text-decoration-none fw-semibold">
                        Sign in here
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;