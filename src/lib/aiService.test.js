import { generateWeeklyInsights } from './aiService';

jest.mock('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
      getGenerativeModel: jest.fn().mockReturnValue({
        generateContent: jest.fn().mockResolvedValue({
          response: {
            text: () => JSON.stringify({
              score: 85,
              summary: "Great week!",
              topImprovement: "Good transport",
              topAreaOfConcern: "Energy",
              recommendations: ["Turn off lights"]
            })
          }
        })
      })
    }))
  };
});

describe('aiService', () => {
  it('returns default fallback when recentLogs is empty', async () => {
    const result = await generateWeeklyInsights([]);
    expect(result.score).toBe(50);
    expect(result.summary).toContain("Not enough data");
  });

  it('calls Gemini when logs are present', async () => {
    const logs = [{ date: "2026-10-01", action: "Commute", category: "Transport" }];
    const result = await generateWeeklyInsights(logs);
    expect(result.score).toBe(85);
    expect(result.summary).toBe("Great week!");
  });
});
