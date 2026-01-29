
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface FilePart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export const analyzeLifeEvent = async (
  input: string, 
  categories: string[], 
  userContext: string,
  filePart?: FilePart
): Promise<AIAnalysisResponse> => {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];

  const contents: any[] = [];
  
  // Add file part if exists
  if (filePart) {
    contents.push(filePart);
  }

  // Add text prompt
  const prompt = `Analyze this personal life event entry.
    ${filePart ? "I have attached a file (image, document, or audio) for analysis. Please extract relevant data from it." : ""}
    
    Current Date Context: ${dateStr}.
    Valid Categories to choose from: ${categories.join(', ')}.
    
    PERSONAL USER CONTEXT:
    ${userContext}
    
    User Text/Context: "${input || "Analyze the attached file content."}"`;

  contents.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: contents },
    config: {
      systemInstruction: `You are a High-Order Life Analytics Intelligence.

      MISSION:
      Extract structured data to help the user track their life journey.

      SCORING RUBRIC (Use this to Calibrate Stats):
      
      SIGNIFICANCE (1-10):
      1-2: Routine (Meals, chores, commute)
      3-4: Small Win/Loss (Completed task, minor annoyance)
      5-6: Memorable (Date night, great workout, vivid dream, argument)
      7-8: Pivotal (Promotion, breakup, trip start, expensive purchase)
      9-10: Life-Changing (Marriage, birth, death, moving house, major accident)

      SENTIMENT (-1.0 to 1.0):
      -1.0: Devastating/Tragic
      -0.5: Frustrating/Sad
      0.0: Neutral/Informational
      0.5: Happy/Satisfying
      1.0: Euphoric/Life-affirming

      DATA EXTRACTION RULES:
      1. DOCUMENTS: If it's a receipt/statement, categorize as Finance.
      2. AUDIO: Transcribe core emotional meaning.
      3. CATEGORIZATION: Map to the most relevant category from the list.

      OUTPUT:
      Respond ONLY in JSON. Summary should be 3rd person.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Action-oriented short title" },
          date: { type: Type.STRING, description: "YYYY-MM-DD" },
          category: { type: Type.STRING, description: "Exact category match from list" },
          sentiment: { type: Type.NUMBER, description: "-1.0 to 1.0" },
          significance: { type: Type.NUMBER, description: "1 to 10" },
          summary: { type: Type.STRING, description: "Brief intelligent summary" }
        },
        required: ["title", "date", "category", "sentiment", "significance", "summary"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text);
    return result as AIAnalysisResponse;
  } catch (err) {
    console.error("AI parsing error:", err);
    throw new Error("Failed to parse AI response.");
  }
};

export const generatePeriodSummary = async (
  events: any[],
  periodLabel: string,
  userContext: string
): Promise<string> => {
    if (events.length === 0) return "No events recorded for this period. Capture some memories to generate a narrative.";

    const eventsText = events.map(e =>
        `- [${e.timestamp}] ${e.title} (${e.category}): ${e.description} (Sentiment: ${e.sentiment}, Significance: ${e.significance})`
    ).join('\n');

    const prompt = `You are a personal biographer and life coach.
    
    TASK:
    Write a cohesive, insightful narrative summary for the user's life during the following period: ${periodLabel}.
    
    USER CONTEXT:
    ${userContext}
    
    EVENTS LOG:
    ${eventsText}
    
    GUIDELINES:
    1. Write in the second person ("You experienced...", "Your week began with...").
    2. Don't just list events; connect them narratively. Find patterns, cause-and-effect, or emotional arcs.
    3. Highlight the most significant events (high significance score).
    4. Offer a brief closing reflection or advice based on the data.
    5. Use Markdown formatting (bolding, paragraphs) to make it readable.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [{ text: prompt }] },
        config: {
            systemInstruction: "You are an insightful, empathetic biographer analyzing life data to find meaning and patterns.",
        }
    });

    return response.text || "Could not generate summary.";
};
