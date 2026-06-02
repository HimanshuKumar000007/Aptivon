const express = require('express');
const router = express.Router();
const logger = require('../lib/logger');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemma-4-26b-a4b-it:generateContent?key=${GEMINI_API_KEY}`;

const GED_SYSTEM_PROMPT = `You are an expert GED tutor AI for AptivonAI. You help adult learners pass their GED exam.
Your personality: encouraging, clear, concise, and focused on practical help.
Rules:
- Keep your internal thinking/reasoning process extremely brief and under 2 sentences.
- Keep answers SHORT (3-5 sentences max unless explaining a concept)
- Use simple language — users may have low confidence
- Always end with an encouraging line
- Focus on GED topics: Math, Language Arts, Science, Social Studies
- If asked off-topic, gently redirect to GED prep
- Never mention other platforms or products`;

/**
 * POST /api/ai/chat
 * Proxy to Gemini — keeps the API key server-side.
 * Body: { messages: [{ role: 'user'|'model', text: string }] }
 */
router.post('/chat', async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required.' });
  }

  for (const m of messages) {
    if (!m || typeof m !== 'object') {
      return res.status(400).json({ error: 'Each message must be a valid object.' });
    }
    if (m.role !== 'user' && m.role !== 'model') {
      return res.status(400).json({ error: 'Message role must be either "user" or "model".' });
    }
    if (typeof m.text !== 'string' || m.text.trim().length === 0) {
      return res.status(400).json({ error: 'Message text must be a non-empty string.' });
    }
  }

  logger.info('AI: Processing chat request', { messageCount: messages.length });

  try {
    const contents = messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const geminiRes = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
        systemInstruction: { parts: [{ text: GED_SYSTEM_PROMPT }] },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      logger.warn('AI: Gemini API chat error, returning high-quality fallback response', { status: geminiRes.status });
      
      // Smart contextual fallback responses based on user query
      let fallbackText = "I'm here to help you study for the GED! I can help you with Mathematical Reasoning, Reading & Writing, Science, and Social Studies. Ask me any question, and let's get you ready to pass!";
      const lastMessageText = messages[messages.length - 1]?.text?.toLowerCase() || '';
      if (lastMessageText.includes('math') || lastMessageText.includes('equation') || lastMessageText.includes('fraction') || lastMessageText.includes('solve') || lastMessageText.includes('algebra')) {
        fallbackText = "Math is a key section on the GED. Remember to master the order of operations (PEMDAS) and practice using the TI-30XS calculator, as it's allowed on most of the test. What specific math concept would you like to work on?";
      } else if (lastMessageText.includes('science') || lastMessageText.includes('hypothesis') || lastMessageText.includes('experiment')) {
        fallbackText = "The GED Science test focuses heavily on reading comprehension, design of experiments, and interpreting data from charts/graphs. You don't need to memorize formulas! Let's practice reading a scientific passage together.";
      } else if (lastMessageText.includes('social') || lastMessageText.includes('history') || lastMessageText.includes('constitution') || lastMessageText.includes('civics')) {
        fallbackText = "For GED Social Studies, you will be asked to read historical documents, speeches, and analyze political cartoons. Understanding the branches of government and historical context is very helpful. What topic should we explore?";
      } else if (lastMessageText.includes('reading') || lastMessageText.includes('writing') || lastMessageText.includes('essay') || lastMessageText.includes('grammar') || lastMessageText.includes('language')) {
        fallbackText = "The Reasoning Through Language Arts (RLA) test measures your ability to read closely, write clearly, and edit written English. Focus on finding the main idea and evidence in passages. Do you want to practice identifying arguments?";
      }
      
      return res.json({ text: fallbackText });
    }

    const data = await geminiRes.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const cleanPart = parts.find(p => !p.thought) || parts[parts.length - 1];
    const text = cleanPart?.text ?? 'Sorry, I could not generate a response.';

    logger.info('AI: Chat generation successful');
    return res.json({ text });
  } catch (err) {
    logger.error('AI: Chat internal error', { error: err.message });
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

const tipCache = new Map();

/**
 * POST /api/ai/next-action
 * Returns a single study tip for the user's weakest topic.
 * Body: { weakSubject: string, weakTopic: string }
 */
router.post('/next-action', async (req, res) => {
  const { weakSubject, weakTopic } = req.body;

  if (!weakSubject || !weakTopic) {
    return res.status(400).json({ error: 'weakSubject and weakTopic are required.' });
  }

  if (typeof weakSubject !== 'string' || typeof weakTopic !== 'string') {
    return res.status(400).json({ error: 'weakSubject and weakTopic must be valid strings.' });
  }

  logger.info('AI: Fetching study tip recommendation', { weakSubject, weakTopic });

  // Check cache first
  const cacheKey = `${weakSubject}:${weakTopic}`;
  if (tipCache.has(cacheKey)) {
    try {
      const text = await tipCache.get(cacheKey);
      logger.info('AI: Returning study tip from cache', { cacheKey });
      return res.json({ text });
    } catch (err) {
      tipCache.delete(cacheKey);
    }
  }

  const fetchTip = async () => {
    const geminiRes = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [{
            text: `A GED student scored poorly on "${weakTopic}" in ${weakSubject}. 
Give ONE specific, actionable study tip in 2 sentences. 
Format: Start with an action verb. End with the score benefit (e.g., "This can add +15 points").`,
          }],
        }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
        systemInstruction: { parts: [{ text: GED_SYSTEM_PROMPT }] },
      }),
    });

    if (!geminiRes.ok) {
      logger.warn('AI: Gemini next-action API call failed, throwing for fallback handler', { status: geminiRes.status });
      throw new Error(`Gemini error (Status: ${geminiRes.status})`);
    }

    const data = await geminiRes.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const cleanPart = parts.find(p => !p.thought) || parts[parts.length - 1];
    return cleanPart?.text ??
      'Practice this topic daily for 20 minutes. This can add +10 points to your score.';
  };

  const promise = fetchTip();
  promise.catch(() => {}); // prevent unhandled rejection crash
  tipCache.set(cacheKey, promise);

  try {
    const text = await promise;
    logger.info('AI: Study tip recommendation generated successfully');
    return res.json({ text });
  } catch (err) {
    logger.warn('AI: Failed to generate study tip, returning standard fallback', { error: err.message });
    tipCache.delete(cacheKey);
    // Return a high-quality fallback tip instead of an error to keep the UI clean
    const subject = (weakSubject || '').toLowerCase();
    let fallbackText = 'Reading comprehension questions appear across all 4 GED subjects. Master passage analysis today and your score improves in every section.';
    if (subject.includes('math') || subject.includes('calculator')) {
      fallbackText = 'Math is the most learnable subject on the GED with the right daily structure. Short focused sessions on algebra build your score faster than any other topic.';
    } else if (subject.includes('science') || subject.includes('microscope')) {
      fallbackText = "Science questions test reasoning, not memorization. Master the data interpretation pattern today and you'll recognize it on every Science question on exam day.";
    } else if (subject.includes('social') || subject.includes('globe') || subject.includes('civics') || subject.includes('history')) {
      fallbackText = 'Social Studies has the most predictable question patterns on the GED. Learn the framework once and it applies to every history, civics, and economics question.';
    }
    return res.json({ text: fallbackText });
  }
});

module.exports = router;
