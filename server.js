require('dotenv').config(); // 1. ADD THIS at the very top
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

// 2. CHANGE THIS: Get the key from the environment
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Optional: Add a check to ensure the key loaded
if (!GEMINI_API_KEY) {
  console.error("FATAL ERROR: GEMINI_API_KEY is not defined in .env");
  process.exit(1);
}

app.post('/api/ai/analyze', async (req, expressRes) => {
  try {
    // Extract the prompt text from Claude-style request body
    const prompt = req.body.messages[0].content;

    const apiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await apiResponse.json();
    
    // Safety check for API errors (like invalid keys or rate limits)
    if (data.error) {
      return expressRes.status(data.error.code || 500).json(data.error);
    }

    // Convert Gemini response format to Claude-style
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';
    
    expressRes.json({
      content: [{ type: 'text', text }],
    });

  } catch (err) {
    console.error('Error:', err.message);
    expressRes.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => console.log('Backend running on http://localhost:3001'));