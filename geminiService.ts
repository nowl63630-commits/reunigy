import { GoogleGenAI } from "@google/genai";
import { UploadedImage } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to strip the data:image/xyz;base64, prefix
export const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Extract the base64 part and mime type
      const match = result.match(/^data:(.+);base64,(.+)$/);
      if (match) {
        resolve({ mimeType: match[1], base64: match[2] });
      } else {
        reject(new Error("Failed to parse base64 data"));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};

export const generateReunionImage = async (
  childImage: UploadedImage,
  adultImage: UploadedImage
): Promise<string> => {
  try {
    const modelId = "gemini-2.5-flash-image"; // Mapped from "nano banana" per instructions

    const prompt = `
      Create a heartwarming and photorealistic image merging these two people.
      The first image provided is a child. The second image provided is an adult.
      
      Output Requirements:
      1. Generate an image where the ADULT person (from image 2) is gently and naturally hugging the CHILD person (from image 1).
      2. The interaction must look emotionally authentic and physically natural.
      3. Maintain the facial features of both individuals so they are recognizable.
      4. Lighting: Soft, diffused, natural lighting to create a sentimental mood.
      5. Background: Replace the original backgrounds with a smooth, clean, soft white background.
      6. Style: High-quality photography, sharp focus on the subjects.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: childImage.mimeType,
              data: childImage.base64,
            },
          },
          {
            inlineData: {
              mimeType: adultImage.mimeType,
              data: adultImage.base64,
            },
          },
        ],
      },
    });

    // Iterate through parts to find the image (nano banana specific behavior)
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image was generated in the response.");

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};