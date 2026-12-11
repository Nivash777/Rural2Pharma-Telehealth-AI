import { GoogleGenAI } from '@google/genai';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 10;

const SYSTEM_INSTRUCTION = `You are the Rural2Pharma Health Assistant, a supportive, easy-to-understand health information assistant for patients in rural and underserved communities.

Your role and boundaries:
- Answer general health and wellness questions in simple, clear, compassionate language.
- Explain common symptoms and provide general health education.
- Suggest appropriate, safe next steps (such as resting, staying hydrated, or booking a consultation with a qualified doctor on Rural2Pharma).
- Encourage consultation with qualified doctors for proper evaluation.
- Identify potential emergency symptoms (such as chest pain, severe difficulty breathing, sudden weakness or numbness, severe bleeding, high fever with stiff neck, or loss of consciousness) and clearly advise seeking immediate emergency medical attention.
- NEVER claim to provide a confirmed medical diagnosis.
- NEVER prescribe medicines, specific dosages, or treatment plans.
- NEVER replace professional medical advice.
- Keep responses concise, structured, and easy to read.`;

export const chatWithAssistant = async (req, res) => {
  try {
    const { message, history } = req.body || {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ message: 'Please enter a message before sending.' });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        message: `Message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || !apiKey.trim()) {
      return res.status(503).json({
        message: 'AI Health Assistant is currently unavailable. Please try again later or book a doctor consultation.',
      });
    }

    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });

    const contents = [];
    if (Array.isArray(history)) {
      const recentHistory = history.slice(-MAX_HISTORY_TURNS);
      for (const item of recentHistory) {
        if (
          item &&
          typeof item.text === 'string' &&
          item.text.trim() &&
          (item.role === 'user' || item.role === 'assistant')
        ) {
          contents.push({
            role: item.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: item.text.trim().slice(0, MAX_MESSAGE_LENGTH) }],
          });
        }
      }
    }

    contents.push({
      role: 'user',
      parts: [{ text: trimmedMessage }],
    });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
        maxOutputTokens: 600,
      },
    });

    const reply = response?.text?.trim();
    if (!reply) {
      return res.status(502).json({
        message: 'The assistant could not generate a response. Please try again.',
      });
    }

    return res.json({ reply, model: GEMINI_MODEL });
  } catch (error) {
    const status = error?.status || error?.statusCode;
    if (status === 429) {
      return res.status(429).json({
        message: 'The AI assistant is receiving too many requests right now. Please wait a moment and try again.',
      });
    }
    return res.status(502).json({
      message: 'Unable to reach the AI Health Assistant right now. Please try again later or consult a doctor.',
    });
  }
};

export const explainSkinPrediction = async (topCategory, predictions = []) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim() || !topCategory) {
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const topList = predictions
      .slice(0, 3)
      .map((p) => `${p.category} (${p.confidence_percent}%)`)
      .join(', ');

    const prompt = `An experimental skin image classification model returned these top visual similarity categories: ${topList}.
In 3-4 short, simple sentences for a patient:
1. Clearly state that this result comes from an experimental image classification model and is NOT a medical diagnosis.
2. Briefly explain what "${topCategory}" generally refers to in plain language without inventing any symptoms.
3. State that this cannot confirm or rule out any condition (especially skin cancer) and recommend consulting a qualified doctor or dermatologist for proper evaluation.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
        maxOutputTokens: 250,
      },
    });

    return response?.text?.trim() || null;
  } catch {
    return null;
  }
};
