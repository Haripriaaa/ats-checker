
export interface ATSResult {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  overlapAnalysis: string;
  suggestions: string[];
  feedback: string;
}

export interface AnalysisState {
  loading: boolean;
  error: string | null;
  result: ATSResult | null;
}
