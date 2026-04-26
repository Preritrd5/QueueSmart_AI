import express from 'express';
import cors from 'cors';
import twilio from 'twilio';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from "@google/generative-ai";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ─── Twilio Credentials (loaded from .env) ─────────────────────────────────
const TWILIO_API_KEY_SID    = process.env.TWILIO_API_KEY_SID;
const TWILIO_API_KEY_SECRET = process.env.TWILIO_API_KEY_SECRET;
const TWILIO_ACCOUNT_SID    = process.env.TWILIO_ACCOUNT_SID;

let client;
const isMockTwilio = TWILIO_ACCOUNT_SID?.includes('MOCK') || TWILIO_API_KEY_SID?.includes('MOCK');

if (TWILIO_API_KEY_SID && TWILIO_API_KEY_SECRET && TWILIO_ACCOUNT_SID && !isMockTwilio) {
  client = twilio(TWILIO_API_KEY_SID, TWILIO_API_KEY_SECRET, {
    accountSid: TWILIO_ACCOUNT_SID
  });
  console.log('[TWILIO] Client initialized successfully!');
} else {
  console.warn('[TWILIO] Missing or Mock credentials. Send OTP will use Demo Mode (no real message sent).');
}

// ─── Gemini AI Initialization ──────────────────────────────────────────────
const GEMINI_API_KEY = process.env.VITE_GEMINI_API_KEY;
let genAI;
let model;

if (GEMINI_API_KEY && !GEMINI_API_KEY.includes('MOCK')) {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  console.log('[GEMINI] AI initialized successfully!');
} else {
  console.warn('[GEMINI] Missing or Mock API Key. Symptom analysis will use fallback logic.');
}

// ─── Send OTP via WhatsApp Sandbox (FREE, no registration needed) ───────────
// To use: Join the sandbox first by sending "join <your-sandbox-word>" to +14155238886
// WhatsApp: https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn
app.post('/api/send-otp', async (req, res) => {
    let { phone, otp } = req.body;
    
    // Strip all spaces and ensure proper format: +916363762499
    if (phone) phone = phone.replace(/\s+/g, '').trim();
    
    if (!phone) {
        return res.status(400).json({ error: 'Phone number is required' });
    }

    if (!client) {
        console.log(`[TWILIO DEMO] Simulating OTP ${otp} send to ${phone} (No real message sent)`);
        return res.json({ success: true, channel: 'whatsapp', sid: 'MOCK_SID_DEMO_MODE', demo: true });
    }

    try {
        console.log(`[TWILIO] Sending OTP ${otp} via WhatsApp to ${phone}...`);
        
        // Twilio WhatsApp Sandbox - FREE, works immediately for India
        const message = await client.messages.create({
            body: `🔐 *QueueSmart KYC OTP*\n\nYour verification code is: *${otp}*\n\nValid for 10 minutes. Do not share this code with anyone.`,
            from: 'whatsapp:+14155238886', // Twilio's permanent WhatsApp Sandbox number
            to: `whatsapp:${phone}`        // e.g. whatsapp:+918217315852
        });
        
        console.log(`[TWILIO WhatsApp] Sent! SID: ${message.sid}`);
        res.json({ success: true, channel: 'whatsapp', sid: message.sid });
    } catch (error) {
        console.error('[TWILIO ERROR]', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ─── AI Symptom Analysis Endpoint ──────────────────────────────────────────
app.post('/api/analyze-symptoms', async (req, res) => {
    const { symptoms } = req.body;

    if (!symptoms) {
        return res.status(400).json({ error: 'Symptoms description is required' });
    }

    try {
        if (!model) {
            console.warn('[GEMINI] Model not initialized, using mock analysis.');
            return res.json({
                priorityLevel: "medium",
                recommendedService: "OPD",
                urgency: "Within 30 mins"
            });
        }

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
        
        // Extract JSON from response (handling potential markdown formatting)
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const analysis = JSON.parse(jsonMatch[0]);
            res.json(analysis);
        } else {
            throw new Error("Invalid AI response format");
        }
    } catch (error) {
        console.error('[GEMINI ERROR]', error.message);
        // Fallback to mock data on error
        res.json({
            priorityLevel: "medium",
            recommendedService: "OPD",
            urgency: "Within 30 mins"
        });
    }
});

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

let db;
try {
  const firebaseApp = initializeApp(firebaseConfig);
  db = getFirestore(firebaseApp);
  console.log('[FIREBASE] Server Firebase initialized');
} catch (e) {
  console.error('[FIREBASE] Server Firebase failed', e);
}

// ─── AI Service Time Estimation Endpoint ───────────────────────────────────
app.post('/api/estimate-service-time', async (req, res) => {
    const { symptoms } = req.body;
    if (!symptoms) return res.status(400).json({ error: 'Symptoms description is required' });

    try {
        let severity = "medium";
        let aiEstimatedTime = 30;

        if (model) {
            const prompt = `
                You are an AI for a hospital queue system.
                Analyze the patient symptoms and return a JSON object with:
                1. severity: "high" | "medium" | "low"
                2. estimatedServiceTime: an integer representing minutes (e.g., 45, 30, 10).
                3. priorityLevel: "high" | "medium" | "low"
                4. recommendedService: "OPD" | "Emergency" | "Specialist"
                5. urgency: "Immediate" | "Within 30 mins" | "Flexible"
                
                Symptoms: "${symptoms}"
                
                Return ONLY the JSON object. No other text.
            `;
            const result = await model.generateContent(prompt);
            const text = (await result.response).text();
            
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const analysis = JSON.parse(jsonMatch[0]);
                severity = analysis.severity || analysis.priorityLevel || severity;
                aiEstimatedTime = analysis.estimatedServiceTime || aiEstimatedTime;
                
                // Attach original properties so frontend doesn't break
                req.analysisObj = analysis;
            }
        } else {
            console.warn('[GEMINI] Model not initialized, using mock estimation.');
        }

        // Fetch past averages for this severity
        let historicalAverage = aiEstimatedTime;
        if (db) {
            try {
                const q = query(collection(db, "serviceLogs"), where("severity", "==", severity));
                const snapshot = await getDocs(q);
                if (!snapshot.empty) {
                    let totalTime = 0;
                    let count = 0;
                    snapshot.forEach(doc => {
                        const data = doc.data();
                        if (data.actualTimeTaken) {
                            totalTime += data.actualTimeTaken;
                            count++;
                        }
                    });
                    if (count > 0) {
                        historicalAverage = Math.round(totalTime / count);
                    }
                }
            } catch (dbError) {
                console.warn('[FIRESTORE] Could not fetch service logs:', dbError.message);
            }
        }

        // Hybrid logic
        const finalEstimatedTime = Math.round((aiEstimatedTime + historicalAverage) / 2);

        res.json({
            severity,
            estimatedServiceTime: finalEstimatedTime,
            aiEstimatedTime,
            historicalAverage,
            priorityLevel: req.analysisObj?.priorityLevel || "medium",
            recommendedService: req.analysisObj?.recommendedService || "OPD",
            urgency: req.analysisObj?.urgency || "Within 30 mins"
        });
    } catch (error) {
        console.error('[GEMINI ERROR]', error.message);
        res.json({
            severity: "medium",
            estimatedServiceTime: 30,
            aiEstimatedTime: 30,
            historicalAverage: 30
        });
    }
});

app.listen(3001, () => {
    console.log('Backend server running at http://localhost:3001');
});
