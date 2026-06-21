"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "../../lib/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { logout } from "../../lib/authService";
import { findOrCreateLedger, logAction, getRecentLogs } from "../../lib/sheetsService";
import { generateWeeklyInsights } from "../../lib/aiService";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [loading, setLoading] = useState(true);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  
  // Form state
  const [actionDesc, setActionDesc] = useState("");
  const [category, setCategory] = useState("Transport");
  const [logStatus, setLogStatus] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          // Initialize their ledger
          const id = await findOrCreateLedger();
          setSpreadsheetId(id);
        } catch (error) {
          console.error("Failed to init ledger:", error);
          // If the OAuth token was lost (e.g. page refresh), force re-login
          if (error.message.includes("No Google OAuth token")) {
             await logout();
             router.push("/");
             return;
          }
        }
        setLoading(false);
      } else {
        router.push("/");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleLogAction = async (e) => {
    e.preventDefault();
    if (!actionDesc) return;
    
    setLogStatus("Logging...");
    try {
      await logAction(spreadsheetId, {
        date: new Date().toISOString().split('T')[0],
        action: actionDesc,
        category: category,
        notes: ""
      });
      setLogStatus("Successfully logged!");
      setActionDesc("");
      setTimeout(() => setLogStatus(""), 3000);
    } catch (error) {
      console.error(error);
      setLogStatus("Error logging action.");
    }
  };

  const handleGenerateInsights = async () => {
    setInsightLoading(true);
    try {
      const recentLogs = await getRecentLogs(spreadsheetId, 7);
      const generatedInsights = await generateWeeklyInsights(recentLogs);
      setInsights(generatedInsights);
    } catch (error) {
      console.error(error);
      alert("Failed to generate insights. Ensure your API key is set.");
    }
    setInsightLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
        <div className="animate-pulse w-10 h-10 border-t-4 border-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4 md:p-8">
      {/* Header */}
      <header className="flex justify-between items-center mb-12 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20 flex items-center justify-center font-bold text-lg">
            {user?.displayName?.charAt(0) || "U"}
          </div>
          <div>
            <h1 className="font-bold text-xl">Welcome, {user?.displayName?.split(" ")[0]}</h1>
            <p className="text-zinc-400 text-sm">Carbon Ledger Active</p>
          </div>
        </div>
        <div className="flex gap-4">
          {spreadsheetId && (
            <a 
              href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/20 transition-all flex items-center gap-2"
            >
              <span>📊</span> View Sheet
            </a>
          )}
          <button 
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
          >
            Sign Out
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Action Logger Panel */}
        <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none"></div>
          
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
            <span>📝</span> Log Activity
          </h2>
          
          <form onSubmit={handleLogAction} className="space-y-6 relative z-10">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">What did you do today?</label>
              <input 
                type="text" 
                value={actionDesc}
                onChange={(e) => setActionDesc(e.target.value)}
                placeholder="e.g., Commuted 15km by metro"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Category</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none"
              >
                <option value="Transport">Transport</option>
                <option value="Food">Food</option>
                <option value="Energy">Energy</option>
                <option value="Consumption">Shopping & Consumption</option>
              </select>
            </div>

            <button 
              type="submit"
              disabled={!actionDesc || !!logStatus}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {logStatus || "Save to Ledger"}
            </button>
          </form>
        </div>

        {/* AI Insights Panel */}
        <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-8 backdrop-blur-sm relative overflow-hidden flex flex-col">
          <div className="absolute top-0 left-0 w-64 h-64 bg-teal-500/5 blur-[80px] rounded-full pointer-events-none"></div>
          
          <div className="flex justify-between items-start mb-6 relative z-10">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <span>✨</span> Gemini Insights
            </h2>
            <button 
              onClick={handleGenerateInsights}
              disabled={insightLoading || !spreadsheetId}
              className="px-4 py-2 text-sm bg-white text-black font-semibold rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {insightLoading ? "Analyzing..." : "Generate Audit"}
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center relative z-10">
            {!insights && !insightLoading && (
              <div className="text-center text-zinc-500 py-12">
                <div className="text-4xl mb-4">🤖</div>
                <p>Click "Generate Audit" to let Gemini analyze your recent ledger entries.</p>
              </div>
            )}

            {insightLoading && (
              <div className="text-center text-zinc-500 py-12 flex flex-col items-center">
                <div className="w-8 h-8 border-t-2 border-teal-500 rounded-full animate-spin mb-4"></div>
                <p>Reading 7-day ledger & running AI models...</p>
              </div>
            )}

            {insights && !insightLoading && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center gap-6 bg-black/40 p-6 rounded-2xl border border-white/5 shadow-inner">
                  <div className="w-24 h-24 shrink-0 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-4xl font-extrabold shadow-[0_0_30px_rgba(52,211,153,0.3)]">
                    {insights.score}
                  </div>
                  <div>
                    <h3 className="text-zinc-400 text-sm font-bold uppercase tracking-widest mb-1">Eco Score</h3>
                    <p className="text-lg font-medium text-white leading-relaxed">{insights.summary}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl flex flex-col">
                    <h4 className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                      <span>🌱</span> Top Improvement
                    </h4>
                    <p className="text-sm text-emerald-50 leading-relaxed">{insights.topImprovement}</p>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl flex flex-col">
                    <h4 className="text-red-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                      <span>⚠️</span> Area of Concern
                    </h4>
                    <p className="text-sm text-red-50 leading-relaxed">{insights.topAreaOfConcern}</p>
                  </div>
                </div>

                <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                  <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-widest mb-4">Action Plan</h4>
                  <ul className="space-y-3">
                    {insights.recommendations.map((rec, i) => (
                      <li key={i} className="flex gap-4 text-sm items-start bg-white/5 p-3 rounded-xl border border-white/5">
                        <span className="text-teal-400 mt-0.5 text-lg">▹</span>
                        <span className="text-zinc-300 leading-relaxed">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
