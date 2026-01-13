import { GoogleGenAI } from "@google/genai";
import { GeminiModel } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

// Initialize the client. The API key is injected via environment variable.
// In a real build step, this would be process.env.API_KEY.
// We assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateChamathResponse = async (
  userMessage: string,
  modelName: GeminiModel,
  contextData: string
): Promise<string> => {
  try {
    const fullSystemInstruction = `${SYSTEM_INSTRUCTION}

Here is a set of relevant posts from your personal archive to help ground your response in your actual history and tone:
${contextData}
`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: userMessage,
      config: {
        systemInstruction: fullSystemInstruction,
        temperature: 0.8, // Slightly creative but grounded
        maxOutputTokens: 1000, // Keep it punchy, but allow room for "long form" if asked
      },
    });

    return response.text || "I have nothing to say about that. Next.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("The math ain't mathin' right now. Network error.");
  }
};