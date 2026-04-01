// src/services/aiService.js
export const getAiAnswer = async (question, context) => {
  try {
    // Make sure this matches your backend URL/port
    const response = await fetch('http://localhost:8000/api/ai/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, context })
    });
    
    const data = await response.json();
    
    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to fetch AI response');
    }
    
    return data;
  } catch (error) {
    console.error('AI Service Error:', error);
    throw error;
  }
};