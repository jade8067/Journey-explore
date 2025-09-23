import { GoogleGenAI, Type } from "@google/genai";
import { Journey, TaskType } from "../types";
import { PREDEFINED_BADGES } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType
    },
  };
};

export const validatePhotoTask = async (
  base64Image: string,
  mimeType: string,
  landmark: string
): Promise<boolean> => {
  try {
    const imagePart = fileToGenerativePart(base64Image, mimeType);
    const textPart = {
      text: `Is there a ${landmark} in this image? Please answer with only "yes" or "no".`
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
    });

    const resultText = response.text.trim().toLowerCase();
    return resultText.includes('yes');
  } catch (error) {
    console.error("Error validating image with Gemini API:", error);
    return false;
  }
};


const journeySchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING },
        title: { type: Type.STRING },
        destination: { type: Type.STRING },
        areas: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    coords: {
                        type: Type.OBJECT,
                        properties: {
                            x: { type: Type.INTEGER, description: "X coordinate (percentage, 5-95)" },
                            y: { type: Type.INTEGER, description: "Y coordinate (percentage, 5-95)" }
                        }
                    },
                    tasks: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                id: { type: Type.STRING },
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                type: { type: Type.STRING, enum: Object.values(TaskType) },
                                xp: { type: Type.INTEGER },
                                score: { type: Type.INTEGER },
                                areaId: { type: Type.STRING },
                                badgeId: { type: Type.STRING, nullable: true },
                                validation: {
                                    type: Type.OBJECT,
                                    properties: {
                                        landmark: { type: Type.STRING, nullable: true },
                                        correctAnswer: { type: Type.STRING, nullable: true }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
};

export const generateJourneyForDestination = async (destination: string): Promise<Journey> => {
    try {
        const badgeIdList = PREDEFINED_BADGES.map(b => b.id).join(', ');

        const prompt = `You are a creative travel guide AI. Generate a 'Journey' for a user whose dream destination is ${destination}.
        - Create a journey ID as a lowercase string (e.g., 'journey-tokyo-123').
        - Provide an exciting journey title (e.g., "Secrets of ${destination}").
        - Set the destination name to "${destination}".
        - Create an array of 2-4 distinct 'areas' for this journey. Each area should be a famous district or region within ${destination}.
        - For each area, provide a creative name, a short description, and a unique ID (e.g., 'shibuya-crossing').
        - For each area, provide map coordinates 'coords'. 'x' and 'y' should be integers between 5 and 95 to avoid edges. Distribute the areas logically on a 100x100 map.
        - For each area, generate an array of 3-5 creative tasks. Ensure tasks have unique IDs and the areaId is set correctly.
        - Include a variety of task types: PHOTO, FOOD, EXPLORE, KNOWLEDGE, INTERACTION, DAILY.
        - For PHOTO tasks, specify a famous landmark in the validation object.
        - For KNOWLEDGE tasks, provide a correctAnswer in the validation object.
        - Assign appropriate XP (10-150) and score (5-75) values.
        - You can optionally assign a badgeId to a task from this list: ${badgeIdList}. Assign each badge ID at most once.
        - Respond ONLY with the JSON object matching the provided schema.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: journeySchema,
            },
        });
        
        const jsonText = response.text.trim();
        const generatedJourney = JSON.parse(jsonText);
        
        // Combine predefined badges with the generated journey data
        return {
            ...generatedJourney,
            badges: PREDEFINED_BADGES,
        };

    } catch (error) {
        console.error("Error generating journey with Gemini API:", error);
        throw new Error(`Failed to generate a journey for ${destination}. Please try again.`);
    }
};