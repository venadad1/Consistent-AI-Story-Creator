import { GoogleGenAI } from "@google/genai";
import { Character } from '../types';

export const generateImageWithGemini = async (
  prompt: string,
  characters: Character[],
  aspectRatio: string,
  customAspectRatio: string
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Construct the parts array
  const parts: any[] = [];

  // Add selected characters as reference images
  characters.filter(c => c.isSelected && c.image).forEach(char => {
    // Add image
    parts.push({
      inlineData: {
        data: char.image!.split(',')[1], // Remove base64 header
        mimeType: char.mimeType,
      },
    });
    // Add context text
    parts.push({
      text: `Reference character: ${char.name}`,
    });
  });

  // Add the main prompt with explicit generation instruction
  let finalPrompt = `Generate an image of ${prompt}`;
  if (aspectRatio === 'Custom' && customAspectRatio) {
    finalPrompt += ` (Aspect Ratio: ${customAspectRatio})`;
  }
  parts.push({ text: finalPrompt });

  // Map Aspect Ratio to API config if standard
  let apiAspectRatio: string | undefined = undefined;
  if (['16:9', '9:16', '1:1', '4:3', '3:4'].includes(aspectRatio)) {
    apiAspectRatio = aspectRatio;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          count: 1,
          ...(apiAspectRatio ? { aspectRatio: apiAspectRatio } : {})
        }
      }
    });

    let textResponse = "";

    // Extract image
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
        // Capture text if image is missing
        if (part.text) {
          textResponse += part.text;
        }
      }
    }

    // If we get here, no image was found. Throw the text response if available.
    if (textResponse) {
      throw new Error(`Model returned text instead of image: "${textResponse.substring(0, 150)}..."`);
    }

    throw new Error("No image generated.");

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error.message || "Failed to generate image.");
  }
};