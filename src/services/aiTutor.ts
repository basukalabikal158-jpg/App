import { GoogleGenAI } from "@google/genai";

let genAI: GoogleGenAI | null = null;

function getAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined");
    }
    genAI = new GoogleGenAI(apiKey);
  }
  return genAI;
}

export async function askAiTutor(question: string, context?: string) {
  try {
    const ai = getAI();
    const model = ai.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: "You are a helpful, encouraging teacher for Class 10 students of Pravat Higher Secondary School, Nepal. Use simple English and include Nepali translations for difficult terms if relevant. Focus on SEE exam preparation.",
    });

    const result = await model.generateContent(`${context ? `Context: ${context}\n\n` : ""}Student Question: ${question}`);
    return result.response.text();
  } catch (error) {
    console.error("AI Tutor Error:", error);
    return "I'm sorry, I'm having trouble connecting to my brain right now. Please try again later!";
  }
}
