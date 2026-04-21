import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Uses Gemini Flash Lite to classify notification priority, category, and
 * provide a brief AI rationale to explain its reasoning.
 *
 * @param {string} title
 * @param {string} message
 * @returns {Promise<{ priority: 'HIGH'|'MEDIUM'|'LOW', category: string, rationale: string }>}
 */
async function analyzeNotification(title, message) {
    const prompt = `You are a notification classification assistant. Analyze the notification below and respond ONLY in valid JSON.

Notification fields:
- title: The subject of the notification
- message: The body/content of the notification

Classify and return a JSON object with exactly these three fields:
1. "priority": one of "HIGH", "MEDIUM", or "LOW"
   - HIGH: urgent actions needed, failures, security issues, immediate attention
   - MEDIUM: reminders, updates, status changes, non-urgent notices
   - LOW: general info, announcements, welcome messages

2. "category": a short 1-2 word label for the domain (e.g. "Finance", "Security", "System", "Marketing", "Social", "Delivery", "Account", "Support")

3. "rationale": a single concise sentence explaining why you assigned this priority and category

Notification:
Title: ${title}
Message: ${message}

Respond with ONLY a JSON object, no markdown, no explanation:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-lite',
            contents: prompt,
        });

        const raw = response.text.trim();

        // Strip markdown code fences if the model wraps the JSON
        const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();

        const parsed = JSON.parse(cleaned);

        const validPriorities = ['HIGH', 'MEDIUM', 'LOW'];
        const priority = validPriorities.includes(parsed.priority?.toUpperCase())
            ? parsed.priority.toUpperCase()
            : 'LOW';

        const category = typeof parsed.category === 'string' && parsed.category.trim()
            ? parsed.category.trim()
            : 'General';

        const rationale = typeof parsed.rationale === 'string' && parsed.rationale.trim()
            ? parsed.rationale.trim()
            : 'No rationale provided.';

        return { priority, category, rationale };
    } catch (error) {
        console.error('[aiService] Gemini API error, using defaults:', error.message);
        return { priority: 'LOW', category: 'General', rationale: 'AI classification unavailable.' };
    }
}

export { analyzeNotification };