
import { GoogleGenAI, Type } from "@google/genai";
import { ATSResult } from "../types";

/**
 * ATS Scoring Logic Explanation (AI Prompt Engineering):
 * ---------------------------------------
 * The AI evaluates the alignment based on three primary pillars:
 * 1. Semantic Overlap (40%): Conceptual matching of experience to JD requirements.
 * 2. Keyword Density (40%): Hard skills, tools, and industry-standard terminology.
 * 3. Structural Integrity (20%): Resume formatting, section clarity, and readability.
 */

const SYSTEM_INSTRUCTION = `
You are a Senior Technical Recruiter and ATS Optimization Expert. 
Your goal is to provide a brutal but fair assessment of a resume against a specific Job Description.

Analyze the resume for:
1. Hard Skill Alignment (Specific tools, languages, methodologies).
2. Soft Skill Overlap.
3. Experience relevance.
4. ATS readability.

You MUST return a valid JSON object.
`;

export const analyzeResume = async (
  jobDescription: string,
  fileBase64: string,
  mimeType: string
): Promise<ATSResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Extract base64 data correctly (remove data URL prefix if present)
  const base64Data = fileBase64.includes(',') ? fileBase64.split(',')[1] : fileBase64;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: `JOB DESCRIPTION:\n${jobDescription}` },
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
            { text: "Analyze this resume against the job description above. Provide a detailed ATS score and keyword analysis." }
          ]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "ATS Score from 0 to 100" },
            matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            overlapAnalysis: { type: Type.STRING },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            feedback: { type: Type.STRING },
          },
          required: ["score", "matchedKeywords", "missingKeywords", "overlapAnalysis", "suggestions", "feedback"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("The AI failed to generate an analysis.");
    
    return JSON.parse(resultText) as ATSResult;
  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("Failed to process resume. Please ensure the file is not corrupted.");
  }
};
