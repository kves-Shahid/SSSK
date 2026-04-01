import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import { GoogleGenerativeAI } from "@google/generative-ai"; 

import adminRoutes from "./routes/adminRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import instructorRoutes from "./routes/instructorRoutes.js";
import lessonRoutes from "./routes/lessonRoutes.js";
import moduleRoutes from "./routes/moduleRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";
import instructorCourseRoutes from "./routes/instructorCourseRoutes.js";
import certificateRoutes from './routes/certificateRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

// Load env
dotenv.config();

// Initialize Gemini API
// This will automatically grab GEMINI_API_KEY from .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// App setup
const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

// All Existing Routes
app.use("/api/admin", adminRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/instructor", instructorRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api", instructorCourseRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/payments', paymentRoutes);


app.post("/api/ai/ask", async (req, res) => {
  try {
    const { question, context } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required." });
    }

    // Initialize the updated model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Construct the prompt using the context from the frontend/DB
    const prompt = `
            You are a helpful AI assistant for a Learning Management System (LMS). 
            Use the following context to answer the user's question accurately. 
            
            Context: 
            ${context || "No specific context provided."}

            User Question: 
            ${question}
        `;

    // Generate and send response
    const result = await model.generateContent(prompt);
    const response = await result.response;

    res.status(200).json({
      success: true,
      answer: response.text(),
    });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch response from AI.",
    });
  }
});

// Root endpoint
app.get("/", (_req, res) => res.send("LMS Backend API Running"));

// Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
