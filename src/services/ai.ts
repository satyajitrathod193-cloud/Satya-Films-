import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateFilmPoster(title: string, prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            text: `Create a cinematic movie poster for a film titled "${title}". 
            Story Prompt: ${prompt}. 
            Style: High-end cinematic, detailed, futuristic, dark theme.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4",
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("Poster generation failed:", error);
  }
  return null;
}

export async function generateFilmNarration(title: string, prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Narrate the trailer for the film "${title}". Story: ${prompt}. Make it sound epic and cinematic.` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Fenrir" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return `data:audio/mp3;base64,${base64Audio}`;
    }
  } catch (error) {
    console.error("Narration generation failed:", error);
  }
  return null;
}

export async function generateFilmScript(title: string, prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Write a short 30-second cinematic trailer script for a film titled "${title}". Based on this prompt: ${prompt}`,
    });
    return response.text;
  } catch (error) {
    console.error("Script generation failed:", error);
  }
  return "Script generation failed. Please try again.";
}
