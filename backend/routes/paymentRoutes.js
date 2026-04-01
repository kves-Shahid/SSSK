import express from 'express';
import { initiateCheckout, confirmMockPayment } from '../controllers/paymentController.js';
import { authenticate } from '../middlewares/authMiddleware.js'; 

const router = express.Router();

router.post('/initiate-checkout', authenticate, initiateCheckout);

router.post('/confirm-mock-payment', authenticate, confirmMockPayment);

export default router;