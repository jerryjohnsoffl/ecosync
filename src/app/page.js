"use client";

import { useEffect, useState } from "react";
import { signInWithGoogle } from "../lib/authService";
import { useRouter } from "next/navigation";
import { auth } from "../lib/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push("/dashboard");
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogin = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      router.push("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 border-t-4 border-emerald-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-zinc-400 font-medium tracking-widest uppercase text-sm">Initializing EcoSync</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white relative overflow-hidden flex flex-col">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-600/30 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-800/20 blur-[150px] rounded-full pointer-events-none" />

      {/* Navbar */}
      <nav className="w-full p-6 flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20"></div>
          <span className="font-bold text-xl tracking-tight">EcoSync</span>
        </div>
        <button 
          onClick={handleLogin}
          className="px-5 py-2 text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/10 rounded-full backdrop-blur-md transition-all"
        >
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 z-10 relative">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-400">
          Your Carbon Ledger. <br /> Supercharged by AI.
        </h1>
        <p className="text-zinc-400 max-w-2xl text-lg md:text-xl mb-12 font-light">
          Track your daily actions directly in a private Google Sheet. Let Gemini AI analyze your habits and generate personalized reduction insights in seconds.
        </p>

        <button 
          onClick={handleLogin}
          className="group relative px-8 py-4 bg-white text-zinc-950 font-semibold rounded-full text-lg overflow-hidden shadow-[0_0_40px_rgba(52,211,153,0.3)] hover:shadow-[0_0_60px_rgba(52,211,153,0.5)] transition-all duration-300 hover:scale-105"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
          <span className="relative flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="w-6 h-6" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Connect Google Identity
          </span>
        </button>

        <p className="mt-6 text-sm text-zinc-500">
          Secure OAuth 2.0 • Data stays in your Drive
        </p>
      </main>
    </div>
  );
}
