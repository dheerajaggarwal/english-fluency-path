
import { Type } from "@google/genai";
import { MotivationMessage } from "../types";
import { WRITING_FEEDBACK_PROMPT, AUDIO_FEEDBACK_PROMPT } from "../prompts";
import { INTERVIEW_QUESTIONS, RANDOM_TOPICS } from "../constants";

// Helper for backend calls
const generateContent = async (params: any) => {
  const response = await fetch('/api/gemini/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!response.ok) throw new Error("Gemini API call failed");
  const data = await response.json();
  return { text: data.text };
};

export const getRandomTopic = async (type: 'random' | 'interview', useAI: boolean = false): Promise<string> => {
  if (!useAI) {
    const list = type === 'interview' ? INTERVIEW_QUESTIONS : RANDOM_TOPICS;
    const randomIndex = Math.floor(Math.random() * list.length);
    return list[randomIndex];
  }

  try {
    const prompt = type === 'interview' 
      ? "Give me one common, challenging job interview question for an English learner. Just the question, nothing else."
      : "Give me one creative, interesting writing topic for an English learner (B2 level). Just the topic, nothing else.";

    const response = await generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini topic generation failed:", error);
    const list = type === 'interview' ? INTERVIEW_QUESTIONS : RANDOM_TOPICS;
    return list[Math.floor(Math.random() * list.length)];
  }
};

export const getImageUrl = async (useAI: boolean): Promise<string> => {
  if (!useAI) {
    const randomString = Math.random().toString(36).substring(7);
    return `https://picsum.photos/seed/${randomString}/600/400`;
  }

  try {
    const prompt = "Generate a short, creative, descriptive prompt for an AI image generator. Describe a scene, object, or concept visually. Max 15 words.";
    const response = await generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
    });
    const imagePrompt = response.text.trim();
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}`;
  } catch (error) {
    console.error("Image prompt generation failed:", error);
    const randomString = Math.random().toString(36).substring(7);
    return `https://picsum.photos/seed/${randomString}/600/400`;
  }
};

const extractLevel = (text: string): string | undefined => {
  const match = text.match(/Proficiency Level:\s*\**\s*([A-C][1-2])/i);
  return match ? match[1].toUpperCase() : undefined;
};

export const getWritingFeedback = async (title: string, content: string): Promise<{ feedback: string; level?: string } | null> => {
  try {
    const prompt = `${WRITING_FEEDBACK_PROMPT}\n\nTitle: ${title}\nParagraph: ${content}`;
    const response = await generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
    });
    const feedback = response.text || "";
    const level = extractLevel(feedback);
    return { feedback, level };
  } catch (error) {
    console.error("Gemini writing feedback failed:", error);
    return null;
  }
};

export const getAudioFeedback = async (base64Audio: string): Promise<{ feedback: string; level?: string } | null> => {
  try {
    // Extract base64 data (remove "data:audio/webm;base64," prefix if present)
    const base64Data = base64Audio.split(',')[1] || base64Audio;
    
    const response = await generateContent({
      model: 'gemini-flash-latest',
      contents: [
        { text: AUDIO_FEEDBACK_PROMPT },
        { inlineData: { mimeType: 'audio/webm', data: base64Data } }
      ]
    });
    const feedback = response.text || "";
    const level = extractLevel(feedback);
    return { feedback, level };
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

    const response = await generateContent({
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
