import { GoogleGenerativeAI } from "@google/generative-ai";

// Ensure you have NEXT_PUBLIC_GEMINI_API_KEY in your .env.local
const ai = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || "YOUR_GEMINI_API_KEY");

export const generateWeeklyInsights = async (recentLogs) => {
  if (recentLogs.length === 0) {
    return {
      score: 50,
      summary: "Not enough data for the past 7 days to generate insights.",
      topImprovement: "Start logging your actions!",
      topAreaOfConcern: "No actions logged.",
      recommendations: ["Log your commute", "Log your meals", "Log your energy usage"]
    };
  }

  const prompt = `
You are an expert environmental auditor and carbon footprint analyst.
Analyze the user's logged actions for the past week:
${JSON.stringify(recentLogs, null, 2)}

Provide a personalized reduction insight based ONLY on these actions.
Output MUST be valid JSON with the following exact structure:
{
  "score": number (0-100 overall eco-friendly score),
  "summary": string (1-2 sentences summarizing the week, e.g., "Your transport carbon footprint dropped 12%..."),
  "topImprovement": string (What they did best),
  "topAreaOfConcern": string (Where they can improve most),
  "recommendations": string[] (2-3 specific, actionable recommendations based on their logs)
}
Do not include markdown blocks like \`\`\`json, just the raw JSON object.
`;

  try {
    const model = ai.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text() || "{}";
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating insights from Gemini", error);
    throw new Error("Failed to generate insights.");
  }
};
