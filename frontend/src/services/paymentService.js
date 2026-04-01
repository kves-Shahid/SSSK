import axiosInstance from './axiosInstance';

export const initiateCheckout = async (courseId) => {
  try {
    const { data } = await axiosInstance.post('/payments/initiate-checkout', { 
      course_id: courseId 
    });
    return data;
  } catch (error) {
    console.error('Error initiating checkout:', error);
    
    if (error.response?.data?.msg) {
      throw new Error(error.response.data.msg);
    } else {
      throw new Error('Failed to start checkout. Please try again.');
    }
  }
};

export const confirmMockPayment = async (payload) => {
  try {
    const { data } = await axiosInstance.post('/payments/confirm-mock-payment', payload);
    return data;
  } catch (error) {
    console.error('Error confirming mock payment:', error);
    
    if (error.response?.data?.msg) {
      throw new Error(error.response.data.msg);
    } else {
      throw new Error('Failed to confirm payment. Please try again.');
    }
  }
};