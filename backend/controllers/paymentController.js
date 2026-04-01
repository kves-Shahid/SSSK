import * as PaymentModel from '../models/paymentModel.js';
import * as EnrollmentModel from '../models/enrollmentModel.js';
import * as CourseModel from '../models/courseModel.js';

// 1. Initiate the Checkout Process
export const initiateCheckout = async (req, res) => {
  const { course_id } = req.body;
  const student_id = req.user.student_id; 

  try {
    // Step 1: Check if the student is already enrolled
    const alreadyEnrolled = await EnrollmentModel.checkEnrollment(student_id, course_id);
    if (alreadyEnrolled) {
      return res.status(400).json({ msg: 'You are already enrolled in this course.' });
    }

    // Step 2: Fetch the course details to get the price
    const course = await CourseModel.fetchCourseById(course_id);
    if (!course) {
      return res.status(404).json({ msg: 'Course not found.' });
    }

    // Step 3: If the course is FREE, bypass payment and enroll immediately
    if (parseFloat(course.price) <= 0) {
      await EnrollmentModel.enrollStudent(student_id, course_id);
      return res.status(200).json({ 
        isFree: true, 
        msg: 'Course is free. Enrolled successfully!' 
      });
    }

    // Step 4: If PAID, generate a mock transaction and save it as PENDING
    const mockTransactionId = `TXN_MOCK_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    
    await PaymentModel.createPendingPayment(
      student_id, 
      course_id, 
      mockTransactionId, 
      course.price
    );

    // Step 5: Send the checkout URL back to the frontend React app
    res.status(200).json({
      isFree: false,
      msg: 'Checkout initiated.',
      transactionId: mockTransactionId,
      amount: course.price,
      checkoutUrl: `/mock-checkout?tx=${mockTransactionId}&course=${course_id}&amount=${course.price}`
    });

  } catch (err) {
    console.error("Initiate Checkout Error:", err);
    res.status(500).json({ msg: 'Failed to initiate checkout', error: err.message });
  }
};

// 2. Confirm the Mock Payment
export const confirmMockPayment = async (req, res) => {
  const { transactionId, course_id, status } = req.body;
  const student_id = req.user.student_id;

  try {
    // Step 1: Verify the transaction actually exists in the DB
    const paymentRecord = await PaymentModel.getPaymentByTransactionId(transactionId);
    
    if (!paymentRecord) {
      return res.status(404).json({ msg: 'Transaction not found.' });
    }

    // Step 2: Handle a failed payment simulation
    if (status !== 'SUCCESS') {
      await PaymentModel.updatePaymentStatus(transactionId, 'FAILED');
      return res.status(400).json({ msg: 'Payment was cancelled or failed.' });
    }

    // Step 3: Handle a successful payment simulation
    // Mark payment as SUCCESS
    await PaymentModel.updatePaymentStatus(transactionId, 'SUCCESS');

    // Enroll the student!
    await EnrollmentModel.enrollStudent(student_id, course_id);

    res.status(201).json({ msg: 'Payment verified and enrollment successful!' });

  } catch (err) {
    console.error("Confirm Payment Error:", err);
    res.status(500).json({ msg: 'Failed to process payment', error: err.message });
  }
};