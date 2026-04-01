import express from 'express';
import { askGemini } from '../controllers/aiController.js';

const router = express.Router();

// POST endpoint: /api/ai/ask
router.post('/ask', askGemini);

export default router;