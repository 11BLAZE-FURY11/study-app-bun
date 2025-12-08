import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not defined in environment variables");
}

/**
 * Singleton instance of the Google GenAI client.
 * Initialized with the API key from environment variables.
 */
export const geminiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
