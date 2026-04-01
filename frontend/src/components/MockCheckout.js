import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { confirmMockPayment } from '../services/paymentService';

const MockCheckout = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Extract the data passed in the URL from the backend
  const transactionId = searchParams.get('tx');
  const courseId = searchParams.get('course');
  const amount = searchParams.get('amount');

  const handlePayment = async (status) => {
    setLoading(true);
    try {
      await confirmMockPayment({
        transactionId: transactionId,
        course_id: courseId,
        status: status 
      });

      if (status === 'SUCCESS') {
        alert('Payment successful! You are now enrolled.');
        // Redirect to course view upon success
        navigate(`/student/course/${courseId}`); 
      } else {
        alert('Payment failed or cancelled.');
        // Redirect back to dashboard upon failure
        navigate('/student-dashboard');
      }
    } catch (error) {
      alert(error.message || 'Error processing payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 mt-5 text-center">
      <div className="card shadow border-0 mx-auto" style={{ maxWidth: '500px' }}>
        <div className="card-header bg-primary text-white py-3">
          <h4 className="mb-0"><i className="bi bi-credit-card me-2"></i>Secure Checkout</h4>
        </div>
        <div className="card-body py-5">
          <h3 className="mb-4 text-dark">Total Due: <span className="text-success">${amount}</span></h3>
          <p className="text-muted small mb-4">Transaction ID: {transactionId}</p>
          
          <div className="d-grid gap-3 px-4">
            <button 
              className="btn btn-success btn-lg fw-bold"
              onClick={() => handlePayment('SUCCESS')}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Simulate Successful Payment'}
            </button>
            <button 
              className="btn btn-outline-danger fw-bold"
              onClick={() => handlePayment('FAILED')}
              disabled={loading}
            >
              Simulate Failed Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockCheckout;