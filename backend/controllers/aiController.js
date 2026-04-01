import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize the Gemini API using the key from your .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const askGemini = async (req, res) => {
    try {
        // Receive the question and the context from the frontend
        const { question, context } = req.body;

        if (!question) {
            return res.status(400).json({ error: "Question is required." });
        }

        // Use the fast, free-tier friendly 1.5 Flash model
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Construct the RAG prompt
        const prompt = `
            You are a helpful AI assistant for a Learning Management System (LMS). 
            Use the following context to answer the user's question accurately. 
            If the answer is not in the context, just answer based on your general knowledge but keep it relevant to an educational platform.
            
            Context: 
            ${context || "No specific context provided."}

            User Question: 
            ${question}
        `;

        // Generate the response
        const result = await model.generateContent(prompt);
        const response = await result.response;
        
        // Send back to frontend
        res.status(200).json({ 
            success: true, 
            answer: response.text() 
        });

    } catch (error) {
        console.error("Gemini API Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to fetch response from AI." 
        });
    }
};