import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { verifyOTP } from '../services/authService';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Retrieve the email and role passed from the Register page
  const email = location.state?.email || '';
  const role = location.state?.role || 'student';

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Safety check in case someone navigates here directly without registering
    if (!email) {
      alert("Missing email information. Please register or log in again.");
      return navigate('/register');
    }

    setIsLoading(true);
    try {
      await verifyOTP({ role, email, otp });
      alert('Email verified successfully! You can now log in.');
      navigate('/login'); // Send them to login after successful verification
    } catch (err) {
      console.error('Verification failed:', err);
      alert(err.message || 'Invalid or expired code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-5">
            <div className="card shadow-lg border-0 rounded-3">
              <div className="card-body p-5 text-center">
                <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-4" 
                     style={{ width: '70px', height: '70px' }}>
                  <i className="bi bi-envelope-check text-white fs-2"></i>
                </div>
                <h3 className="fw-bold text-dark mb-3">Check Your Email</h3>
                <p className="text-muted mb-4">
                  We sent a 6-digit verification code to <br/><strong>{email}</strong>. <br/>
                  Please enter it below to activate your account.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <input 
                      type="text" 
                      className="form-control form-control-lg text-center fw-bold text-primary shadow-sm" 
                      style={{ letterSpacing: '8px', fontSize: '1.5rem' }}
                      id="otp" 
                      maxLength="6"
                      placeholder="------"
                      value={otp} 
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} // Only allow numbers
                      required 
                      autoFocus
                    />
                  </div>

                  <div className="d-grid mb-3">
                    <button 
                      type="submit" 
                      className="btn btn-primary btn-lg fw-semibold py-2" 
                      disabled={isLoading || otp.length !== 6}
                    >
                      {isLoading ? (
                        <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verifying...</>
                      ) : (
                        'Verify Account'
                      )}
                    </button>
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

export default VerifyOTP;