import { GoogleGenAI } from "@google/genai";
import { GeminiResponse, LevelData, SegmentationStats } from "../types";

const initGenAI = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY not found in environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const getAITutorFeedback = async (
  level: LevelData,
  stats: SegmentationStats,
  userThreshold: number,
  seedCount: number
): Promise<GeminiResponse> => {
  const ai = initGenAI();
  if (!ai) {
    return {
      message: "API Key missing. Please configure your environment to use the AI Tutor.",
      type: 'warning'
    };
  }

  try {
    const prompt = `
      You are a friendly and encouraging Computer Vision Professor teaching a student about "Region Oriented Segmentation" and "Region Growing by Pixel Aggregation".
      
      The student just attempted a level.
      Level Objective: ${level.targetDescription} (Ideally requires threshold around ${level.bestThresholdHint}).
      
      Student Performance:
      - Threshold used: ${userThreshold}
      - Seeds placed: ${seedCount}
      - Result Coverage: ${stats.coverage.toFixed(1)}% of the canvas.
      
      Analyze their move. 
      If coverage is very low (<5%), tell them the threshold might be too strict (low) or the seed was on a dark spot.
      If coverage is very high (>90%), tell them the threshold leaked into the background (too high).
      If coverage is reasonable (10-40%), congratulate them but give a nuanced tip about edge sensitivity.
      
      Keep the response short (max 2 sentences). Use emojis.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return {
      message: response.text || "Keep experimenting with the threshold!",
      type: 'info'
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      message: "The Professor is currently offline (API Error). Try again later.",
      type: 'warning'
    };
  }
};

export const getConceptExplanation = async (topic: string): Promise<string> => {
  const ai = initGenAI();
  if (!ai) return "AI unavailable.";

  try {
     const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain "${topic}" in the context of Image Processing and Region Growing to a beginner in 1 short paragraph.`,
    });
    return response.text || "No explanation available.";
  } catch (error) {
    return "Could not fetch explanation.";
  }
}