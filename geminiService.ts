import { GoogleGenAI } from "@google/genai";

// Initialize the client
// NOTE: In a real production app, ensure API_KEY is strictly server-side or proxied.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateBrief = async (
  clientName: string,
  campaignType: string,
  keyMessage: string,
  tone: string
): Promise<string> => {
  try {
    const prompt = `
      Act as a Senior Creative Strategist at White Rivers Media.
      Generate a professional creative brief formatted for an email body.
      
      Client: ${clientName}
      Campaign Type: ${campaignType}
      Key Message: ${keyMessage}
      Tone: ${tone}
      
      Structure:
      1. Subject Line
      2. Objective
      3. Key Deliverables
      4. Target Audience (Infer based on campaign type)
      5. Call to Action for the creative team.
      
      Keep it concise and actionable.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Failed to generate brief.";
  } catch (error) {
    console.error("Gemini Brief Error:", error);
    return "Error connecting to AI service. Please check API Key.";
  }
};

export const sendChatMessage = async (
  message: string,
  history: { role: 'user' | 'model'; content: string }[]
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.content }],
      })),
    });

    const response = await chat.sendMessage({ message });
    return response.text || "I didn't catch that.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Service currently unavailable.";
  }
};
