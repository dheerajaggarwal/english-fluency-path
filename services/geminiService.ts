
import { GoogleGenAI, Type } from "@google/genai";
import { MotivationMessage } from "../types";
import { WRITING_FEEDBACK_PROMPT, AUDIO_FEEDBACK_PROMPT } from "../prompts";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getWritingFeedback = async (title: string, content: string): Promise<string | null> => {
  try {
    const prompt = `${WRITING_FEEDBACK_PROMPT}\n\nTitle: ${title}\nParagraph: ${content}`;
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
    });
    return response.text || null;
  } catch (error) {
    console.error("Gemini writing feedback failed:", error);
    return null;
  }
};

export const getAudioFeedback = async (base64Audio: string): Promise<string | null> => {
  try {
    // Extract base64 data (remove "data:audio/webm;base64," prefix if present)
    const base64Data = base64Audio.split(',')[1] || base64Audio;
    
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: [
        { text: AUDIO_FEEDBACK_PROMPT },
        { inlineData: { mimeType: 'audio/webm', data: base64Data } }
      ]
    });
    return response.text || null;
  } catch (error) {
    console.error("Gemini audio feedback failed:", error);
    return null;
  }
};

export const getMotivation = async (
  completedCount: number,
  totalCount: number,
  streak: number
): Promise<MotivationMessage> => {
  try {
    const prompt = `Act as a personal growth coach. The user is using a YouTube learning app. 
    Progress today: ${completedCount} categories completed out of ${totalCount}. 
    Current longest streak: ${streak} days.
    Provide a short, punchy, high-energy motivational message (max 15 words) and a relevant emoji.
    Return only JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            emoji: { type: Type.STRING }
          },
          required: ["text", "emoji"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Gemini failed:", error);
    return {
      text: completedCount === totalCount ? "You've crushed it today! Keep that fire burning!" : "Every video is a step toward your best self. Let's go!",
      emoji: "🔥"
    };
  }
};
