
import { GoogleGenAI, Type } from "@google/genai";
import { MotivationMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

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
      model: 'gemini-3-flash-preview',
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
