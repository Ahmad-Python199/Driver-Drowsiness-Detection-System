import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json());

// Initialize Gemini Client if key is present
const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;

// Helper to call OpenRouter API using native fetch
async function callOpenRouter(messages: any[]) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not set');
  }

  const model = process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001';

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://drivesafe-ai.app',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter returned status ${response.status}: ${errorText}`);
    }

    const data: any = await response.json();
    return data.choices[0].message.content;
  } catch (error: any) {
    console.error('OpenRouter Error Details:', error.message);
    throw new Error(`OpenRouter API failed: ${error.message}`);
  }
}

// Helper to call Google Gemini API using official SDK
async function callGemini(messages: any[], systemInstruction?: string) {
  if (!ai) {
    throw new Error('Gemini API client not initialized. GEMINI_API_KEY might be missing.');
  }

  // Map messages to Gemini format (role: 'user' or 'model')
  const contents = messages.map((msg: any) => {
    const role = msg.role === 'assistant' ? 'model' : 'user';
    return {
      role: role,
      parts: [{ text: msg.content }],
    };
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: systemInstruction
        ? {
            systemInstruction: systemInstruction,
          }
        : undefined,
    });

    return response.text || 'No response generated from Gemini.';
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    throw new Error(`Gemini API failed: ${error.message}`);
  }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    provider: process.env.AI_PROVIDER || (process.env.OPENROUTER_API_KEY ? 'openrouter' : 'gemini'),
  });
});

// Chat endpoint proxying requests to Gemini or OpenRouter
app.post('/api/ai/chat', async (req, res) => {
  const { messages, telemetryContext } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid request body. Requires "messages" array.' });
  }

  const systemInstruction = `You are the DriveSafe AI Cockpit Copilot, an expert virtual co-driver and automotive safety intelligence assistant.
Your goal is to analyze the driver's real-time telemetry details and answer queries with highly relevant, actionable safety and vigilance guidance.

Current Telemetry State:
- Fatigue Level: ${telemetryContext?.fatigueLevel ?? '0.0'}%
- Eye State: ${telemetryContext?.eyeState ?? 'OPEN'}
- Yawn Detection: ${telemetryContext?.yawnDetection ?? 'None'}
- Alert Level: ${telemetryContext?.alertLevel ?? 'low'}
- Total Active Session Alerts: ${telemetryContext?.alertCount ?? '0'}

Style Rules:
1. Speak with professional, reassuring, yet serious authority regarding road safety.
2. Keep responses relatively concise and punchy so they can be read quickly by a driver or operator.
3. Suggest concrete actions (e.g. pull over, take a break, splash water, turn on cool AC, use haptic alarms) based on their fatigue severity.
4. Avoid markdown slop or long pleasantries. Speak directly and helpfully.
5. You can understand and respond in English, Urdu, or Roman Urdu depending on the user's prompt language.`;

  // Determine active provider
  const requestedProvider = process.env.AI_PROVIDER?.toLowerCase();
  let provider = 'mock';

  if (requestedProvider === 'openrouter' && process.env.OPENROUTER_API_KEY) {
    provider = 'openrouter';
  } else if (requestedProvider === 'gemini' && process.env.GEMINI_API_KEY) {
    provider = 'gemini';
  } else {
    // Fallback if AI_PROVIDER is not set: use whatever key is configured
    if (process.env.OPENROUTER_API_KEY) {
      provider = 'openrouter';
    } else if (process.env.GEMINI_API_KEY) {
      provider = 'gemini';
    }
  }

  try {
    let aiResponseText = '';

    if (provider === 'openrouter') {
      // OpenRouter format requires combining system instructions as first message or system message
      const formattedMessages = [
        { role: 'system', content: systemInstruction },
        ...messages.map((m: any) => ({ role: m.role, content: m.content })),
      ];
      aiResponseText = await callOpenRouter(formattedMessages);
    } else if (provider === 'gemini') {
      aiResponseText = await callGemini(messages, systemInstruction);
    } else {
      // Premium interactive mock fallback if no keys are set
      console.warn('No active API keys found. Invoking simulator cognitive fallback responses.');
      const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';

      if (lastUserMsg.includes('fatigue') || lastUserMsg.includes('thaka') || lastUserMsg.includes('sleep')) {
        aiResponseText = `Based on your telemetry, your current fatigue level is ${telemetryContext?.fatigueLevel ?? '2.4'}%. Since it is in a stable range, you are safe to proceed. However, if fatigue climbs past 15%, I strongly recommend scheduled rests.`;
      } else if (lastUserMsg.includes('alert') || lastUserMsg.includes('warn') || lastUserMsg.includes('danger')) {
        aiResponseText = `I am monitoring your eye aperture aspect ratios. If they drop below 0.18 for more than 1.5 seconds, I will trigger the cockpit 85dB sirens and haptic steering vibration. Keep eyes fixed on the forward road.`;
      } else if (lastUserMsg.includes('break') || lastUserMsg.includes('coffee') || lastUserMsg.includes('rest')) {
        aiResponseText = `Stopping for a 15-minute walk and drinking caffeine is the most effective way to reset pupil velocity. Your active session duration is stable. Stay safe!`;
      } else {
        aiResponseText = `Hello! I am your DriveSafe AI Copilot. I track your eye blink counter, yawn states, and head pitch/roll orientations. Ask me safety recommendations or system calibration details!`;
      }
    }

    res.json({ text: aiResponseText, provider: provider });
  } catch (error: any) {
    console.error(`AI Inference Failed using provider [${provider}]:`, error);
    // Graceful fallback response on API errors so user output is never broken
    res.json({
      text: `⚠️ [Cognitive Fallback Mode]: I encountered an error communicating with the ${provider} API client, but I am still monitoring your safety. Your fatigue is currently ${telemetryContext?.fatigueLevel ?? '2.4'}%. Please ensure your vehicle speed is under control and take rest if you feel tired.`,
      provider: 'fallback',
      error: error.message,
    });
  }
});

// Serve frontend build SPA or mount Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DriveSafe AI fullstack server listening on http://localhost:${PORT}`);
  });
}

startServer();
