/**
 * Firebase Cloud Function Template for Symptom Analysis
 * 
 * To deploy:
 * 1. Initialize Firebase Functions in your project
 * 2. Install @google/generative-ai
 * 3. Add your GEMINI_API_KEY to Firebase secrets
 */

const { onRequest } = require("firebase-functions/v2/https");
const { GoogleGenerativeAI } = require("@google/generative-ai");

exports.analyzeSymptoms = onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  const { symptoms } = req.body;
  if (!symptoms) {
    res.status(400).send({ error: "Symptoms description is required" });
    return;
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
        You are a medical triage assistant for a hospital queue management system.
        Analyze the following patient symptoms and return a JSON object with:
        1. priorityLevel: "high" | "medium" | "low"
        2. recommendedService: "OPD" | "Emergency" | "Specialist"
        3. urgency: "Immediate" | "Within 30 mins" | "Flexible"
        
        Symptoms: "${symptoms}"
        
        Return ONLY the JSON object. No other text.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        res.status(200).send(analysis);
    } else {
        throw new Error("Invalid AI response format");
    }
  } catch (error) {
    console.error('Gemini Error:', error);
    res.status(500).send({ error: "Internal AI Error" });
  }
});
