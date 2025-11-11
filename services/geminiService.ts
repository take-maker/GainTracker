
import { GoogleGenAI, Type } from "@google/genai";
import type { UserProfile, WorkoutPlan } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A brief, encouraging summary of the weekly plan and how it helps the user's goal."
    },
    week: {
      type: Type.ARRAY,
      description: "An array of daily workout objects for the number of days specified in the user's frequency.",
      items: {
        type: Type.OBJECT,
        properties: {
          day: { 
            type: Type.STRING,
            description: "The day of the week for the workout (e.g., 'Monday')."
          },
          focus: { 
            type: Type.STRING,
            description: "The primary muscle groups targeted for the day (e.g., 'Chest & Triceps', 'Legs & Shoulders')."
          },
          exercises: {
            type: Type.ARRAY,
            description: "A list of 5-8 exercises for the daily workout.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                sets: { 
                  type: Type.STRING, 
                  description: "The recommended number of sets, can be a range (e.g., '3-4')."
                },
                reps: { 
                  type: Type.STRING,
                  description: "The recommended repetition range (e.g., '8-12')."
                },
                notes: {
                  type: Type.STRING,
                  description: "Optional brief note on form or intensity (e.g., 'Focus on slow negatives')."
                }
              },
              required: ["name", "sets", "reps"]
            }
          }
        },
        required: ["day", "focus", "exercises"]
      }
    }
  },
  required: ["summary", "week"]
};


export const generateWorkoutPlan = async (profile: UserProfile): Promise<WorkoutPlan> => {
  const prompt = `
    Create a personalized weekly workout plan for the following user. The plan should be structured, effective, and tailored to their specific details.

    User Profile:
    - Age: ${profile.age}
    - Gender: ${profile.gender}
    - Height: ${profile.height} cm
    - Weight: ${profile.weight} kg
    - Training Experience: ${profile.experience}
    - Primary Goal: ${profile.goal}
    - Training Frequency: ${profile.frequency} days per week

    Instructions:
    1.  Design a workout split that logically groups muscles and allows for adequate recovery, based on the user's frequency.
    2.  For each training day, provide a list of 5-8 exercises.
    3.  Select exercises appropriate for the user's experience level. For beginners, focus on compound movements with simpler mechanics. For advanced users, include more complex lifts and isolation exercises.
    4.  Specify a recommended number of sets and a repetition range for each exercise. The reps should align with the user's goal (e.g., lower reps for strength/bulking, higher for endurance/cutting).
    5.  The number of workout days in the final JSON must exactly match the user's specified frequency.
    6.  Include a brief summary that explains the rationale behind the plan and offers a word of encouragement.
    7.  Return the response ONLY in the provided JSON schema format. Do not include any markdown formatting like \`\`\`json.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    const jsonText = response.text.trim();
    const plan = JSON.parse(jsonText) as WorkoutPlan;

    // Basic validation to ensure the structure is correct
    if (!plan.week || !Array.isArray(plan.week) || !plan.summary) {
        throw new Error("Invalid response structure from API.");
    }
    
    return plan;
  } catch (error) {
    console.error("Error generating workout plan:", error);
    throw new Error("Failed to communicate with the AI model.");
  }
};
