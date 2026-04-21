import { GoogleGenAI } from '@google/genai'; // ✅ new package

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function determinePriority(title, message) {
    const prompt = `Classify this notification priority as exactly one word: HIGH, MEDIUM, or LOW.

HIGH: urgent actions, failures, security issues, immediate attention needed.
MEDIUM: reminders, updates, status changes, non-urgent notices.
LOW: general info, announcements, welcome messages.

Title: ${title}
Message: ${message}

Reply with only one word (HIGH, MEDIUM, or LOW):`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-lite', 
            contents: prompt,
        });

        const text = response.text.trim().toUpperCase();

        if (['HIGH', 'MEDIUM', 'LOW'].includes(text)) {
            return text;
        }

        const match = text.match(/\b(HIGH|MEDIUM|LOW)\b/);
        return match ? match[1] : 'LOW';

    } catch (error) {
        console.error('[aiService] Gemini API error, falling back to LOW:', error.message);
        return 'LOW';
    }
}

export { determinePriority };