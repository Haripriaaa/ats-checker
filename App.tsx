
import React, { useState } from 'react';
import { analyzeResume } from './services/geminiService';
import { AnalysisState } from './types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const App: React.FC = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<AnalysisState>({
    loading: false,
    error: null,
    result: null,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // Note: Gemini natively supports PDF and Plain Text. 
      // For DOCX in a pure frontend env, users are encouraged to save as PDF.
      if (selectedFile.type !== 'application/pdf' && selectedFile.type !== 'text/plain') {
        alert('Please upload a PDF or TXT file for accurate analysis.');
        return;
      }
      setFile(selectedFile);
      setState(prev => ({ ...prev, error: null }));
    }
  };

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      setState(prev => ({ ...prev, error: 'Job description is required.' }));
      return;
    }
    if (!file) {
      setState(prev => ({ ...prev, error: 'Resume file is required.' }));
      return;
    }

    setState({ loading: true, error: null, result: null });

    try {
      const base64Data = await readFileAsBase64(file);
      const result = await analyzeResume(jobDescription, base64Data, file.type);
      setState({ loading: false, error: null, result });
    } catch (err: any) {
      setState({ loading: false, error: err.message || 'Analysis failed.', result: null });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#059669'; // Emerald 600
    if (score >= 60) return '#d97706'; // Amber 600
    return '#dc2626'; // Red 600
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Hero Header */}
        <header className="text-center mb-12">
          <div className="inline-block p-2 px-4 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            AI-Powered Career Tools
          </div>
          <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight">
            Smart-ATS <span className="text-indigo-600">Architect</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Bridge the gap between your resume and your dream job with professional semantic analysis.
          </p>
        </header>

        {/* Input Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-slate-900 text-white text-xs">1</span>
              Target Job Description
            </h2>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-slate-800 resize-none font-sans"
            />
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 flex flex-col">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-slate-900 text-white text-xs">2</span>
              Upload Professional Resume
            </h2>
            <div className="flex-1 flex flex-col">
              <label className="flex-1 flex flex-col items-center justify-center border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 transition-all group">
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-slate-700 font-semibold mb-1">
                    {file ? file.name : "Choose PDF or TXT"}
                  </p>
                  <p className="text-xs text-slate-400">PDF is highly recommended for best results</p>
                </div>
                <input type="file" className="hidden" accept=".pdf,.txt" onChange={handleFileChange} />
              </label>

              {state.error && (
                <p className="mt-4 text-sm text-red-500 font-medium bg-red-50 p-3 rounded-lg border border-red-100">
                  ⚠️ {state.error}
                </p>
              )}

              <button
                onClick={handleAnalyze}
                disabled={state.loading}
                className={`mt-6 w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${
                  state.loading 
                  ? 'bg-slate-400 cursor-not-allowed' 
                  : 'bg-slate-900 hover:bg-slate-800 shadow-slate-200'
                }`}
              >
                {state.loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing with AI...
                  </>
                ) : 'Analyze Match Score'}
              </button>
            </div>
          </div>
        </div>

        {/* Results Visualizer */}
        {state.result && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8 pb-20">
            {/* High Level Stats */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-4 bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center justify-center">
                <div className="relative w-48 h-48 mb-6">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="96" cy="96" r="86" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-slate-100" />
                    <circle
                      cx="96" cy="96" r="86"
                      stroke="currentColor" strokeWidth="16" fill="transparent"
                      strokeDasharray={540}
                      strokeDashoffset={540 - (540 * state.result.score) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                      style={{ color: getScoreColor(state.result.score) }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-6xl font-black text-slate-900 leading-none">{state.result.score}</span>
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-tighter">Match</span>
                  </div>
                </div>
                <p className="text-center text-slate-600 italic px-4">
                  "{state.result.feedback}"
                </p>
              </div>

              <div className="md:col-span-8 bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-8">Keyword Distribution</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Matched', count: state.result.matchedKeywords.length },
                      { name: 'Missing', count: state.result.missingKeywords.length }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={60}>
                        <Cell fill="#059669" />
                        <Cell fill="#dc2626" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Keyword Analysis Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-emerald-50 px-8 py-4 border-b border-emerald-100">
                  <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                    Strength: Matched Keywords
                  </h3>
                </div>
                <div className="p-8">
                  <div className="flex flex-wrap gap-2">
                    {state.result.matchedKeywords.map((kw, i) => (
                      <span key={i} className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold border border-emerald-100">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-rose-50 px-8 py-4 border-b border-rose-100">
                  <h3 className="font-bold text-rose-800 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    Critical Gaps: Missing Keywords
                  </h3>
                </div>
                <div className="p-8">
                  <div className="flex flex-wrap gap-2">
                    {state.result.missingKeywords.map((kw, i) => (
                      <span key={i} className="px-4 py-2 bg-rose-50 text-rose-700 rounded-xl text-sm font-semibold border border-rose-100">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* AI Coaching Panel */}
            <div className="bg-slate-900 rounded-3xl shadow-2xl p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45l8.15 14.1H3.85L12 5.45zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"/></svg>
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
                  <span className="text-indigo-400">#</span> Professional Action Plan
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 space-y-6">
                    {state.result.suggestions.map((s, i) => (
                      <div key={i} className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold">
                          {i + 1}
                        </div>
                        <p className="text-slate-300 leading-relaxed text-lg">
                          {s}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                    <h4 className="font-bold text-indigo-400 mb-4 uppercase tracking-wider text-xs">Semantic Overlap Analysis</h4>
                    <p className="text-slate-400 text-sm leading-relaxed italic">
                      {state.result.overlapAnalysis}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
