import { GoogleGenAI, Type } from "@google/genai";
import { StartupIdea, RefinedPrompt, ArchitecturePlan } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to ensure we have a key (basic check, though UI handles this implicitly by expecting env)
const checkKey = () => {
  if (!apiKey) throw new Error("API Key not found in environment variables.");
};

export const generateStartupIdeas = async (domain: string): Promise<StartupIdea[]> => {
  checkKey();
  
  const prompt = `Generate 3 unique, innovative startup ideas specifically for the domain: "${domain}". 
  These ideas must heavily utilize Google's Gemini API (multimodal capabilities, long context, or reasoning) as a core competitive advantage.
  The output must be a JSON array.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            tagline: { type: Type.STRING },
            description: { type: Type.STRING },
            targetAudience: { type: Type.STRING },
            geminiFeature: { type: Type.STRING, description: "Specific Gemini API feature used (e.g., 2M context window, native audio)" },
          },
          required: ["id", "title", "tagline", "description", "targetAudience", "geminiFeature"],
        },
      },
    },
  });

  const text = response.text;
  if (!text) return [];
  return JSON.parse(text) as StartupIdea[];
};

export const refinePromptToPrototype = async (idea: StartupIdea): Promise<RefinedPrompt> => {
  checkKey();

  const prompt = `Act as a Prompt Engineer expert. Convert the following startup idea into a structured "System Prompt" that I can feed into an AI coding assistant (like Gemini Code Assist) to build a working prototype.
  
  Startup Idea: ${idea.title} - ${idea.description}
  Core Feature: ${idea.geminiFeature}
  
  The output must be a JSON object representing the components of a perfect prompt.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          context: { type: Type.STRING },
          task: { type: Type.STRING },
          constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
          outputFormat: { type: Type.STRING },
        },
        required: ["role", "context", "task", "constraints", "outputFormat"],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("Failed to generate prompt refinement");
  return JSON.parse(text) as RefinedPrompt;
};

export const generateArchitecturePlan = async (idea: StartupIdea): Promise<ArchitecturePlan> => {
  checkKey();

  const prompt = `Create a technical architecture plan for a prototype of: ${idea.title}.
  Analyze its market viability (0-100) and break down viability factors (Technical Feasibility, Market Demand, Innovation, Scalability, Monetization) for a chart.
  Suggest a stack focusing on React, Tailwind, and Gemini API.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', // Using a stronger model for complex reasoning
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 1024 }, // Enable thinking for deeper architectural analysis
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          frontend: { type: Type.ARRAY, items: { type: Type.STRING } },
          backend: { type: Type.ARRAY, items: { type: Type.STRING } },
          geminiIntegration: { type: Type.STRING },
          dataModel: { type: Type.ARRAY, items: { type: Type.STRING } },
          viabilityScore: { type: Type.NUMBER },
          marketAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.NUMBER },
              },
            },
          },
        },
        required: ["frontend", "backend", "geminiIntegration", "dataModel", "viabilityScore", "marketAnalysis"],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("Failed to generate architecture");
  return JSON.parse(text) as ArchitecturePlan;
};
