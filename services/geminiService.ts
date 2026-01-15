import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ExtractionResponse } from "../types";

const apiKey = process.env.API_KEY;

// Define the expected JSON structure for the model
const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A brief analysis of the client's business requirement.",
    },
    categories: {
      type: Type.ARRAY,
      description: "List of Google Maps categories ordered from broadest (Major) to most specific (Niche).",
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: "The exact Google Maps Business Category name.",
          },
          relevance: {
            type: Type.STRING,
            description: "Why this category fits the requirement.",
          },
          estimatedVolume: {
            type: Type.STRING,
            enum: ["Major", "Moderate", "Specific", "Niche"],
            description: "The classification of the category breadth.",
          },
        },
        required: ["category", "relevance", "estimatedVolume"],
      },
    },
  },
  required: ["summary", "categories"],
};

export const extractCategories = async (inputConfig: string): Promise<ExtractionResponse> => {
  if (!apiKey) {
    throw new Error("API Key is missing in process.env");
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
    You are an expert Lead Generation Specialist and Google Maps Scraper Technician.
    
    Your goal is to accept a raw "Client Requirement" (often from Fiverr/Upwork) and convert it into a prioritized list of specific "Google Maps Business Categories".
    
    CRITICAL RULE: You must order the categories from MAJOR (General/Broad) to LESSER (Specific/Niche).
    
    Example Logic:
    If client wants "Vegan Pizza Places":
    1. Restaurant (Major/Broad)
    2. Pizza Restaurant (Moderate)
    3. Vegan Restaurant (Specific)
    4. Gluten-free Restaurant (Niche - if implied)
    
    Ensure the 'category' field contains ONLY valid, existing Google Maps Category names. Do not invent new categories.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [{ text: `Client Requirement: "${inputConfig}"\n\nExtract the Google Maps categories.` }],
        },
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for deterministic, factual categories
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text) as ExtractionResponse;
    return data;

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};
