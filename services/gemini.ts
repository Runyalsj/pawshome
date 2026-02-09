
import { GoogleGenAI } from "@google/genai";

// Always initialize with named parameter and direct process.env.API_KEY reference
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPetAdvice = async (userMessage: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction: "你是一个专业的宠物领养和护理助手。你应该友好、简洁，并根据用户的提问提供关于宠物领养、训练或日常护理的建议。如果用户提到具体的宠物（如金毛、比格犬、英短），请给出相关的专业知识。",
        temperature: 0.7,
      }
    });
    // Access response.text directly (it's a property, not a method)
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "对不起，我现在无法回答您的问题，请稍后再试。";
  }
};
