"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BACKEND } from "@/config";
import { DashNavbar } from "@/components/DashNav";
import { useRouter } from "next/navigation";
import { HiChartBar, HiClock, HiStar, HiTrendingUp } from 'react-icons/hi';
import BackgroundMusic from "@/components/BackgroundMusic";
/**
 * VISUAL MATCH: Replaced the old compass with the dashboard's custom expedition spinner.
 */
const CustomSpinner: React.FC = () => (
    <div className="flex flex-col items-center">
        <div className="relative w-16 h-16 animate-spin-slow mb-4">
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl">
                <circle cx="50" cy="50" r="45" fill="#E87A90" stroke="#5DBAAA" strokeWidth="4" />
                <path d="M50 10 L55 45 L50 55 L45 45 Z" fill="#F5E6D3" />
                <path d="M50 90 L45 55 L50 45 L55 55 Z" fill="#5DBAAA" />
                <circle cx="50" cy="50" r="5" fill="#E87A90" />
            </svg>
        </div>
    </div>
);

interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  userId: string;
  rank: number;
}

interface UserStats {
  points: number;
  rank: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userEntry, setUserEntry] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [floatingCoins, setFloatingCoins] = useState<Array<{ id: number; left: number; delay: number; duration: number }>>([]);

  const router = useRouter();

  /**
   * BACKEND LOGIC PRESERVED: 
   * Fetches data using the same API endpoints and credentials.
   */
  const fetchLeaderboard = useCallback(async () => {
    try {
      const [leaderboardRes, statsRes] = await Promise.all([
        fetch(`${BACKEND}/api/leaderboard`, {
          method: "GET",
          credentials: "include",
        }),
        fetch(`${BACKEND}/api/my-points`, {
          method: "GET",
          credentials: "include",
        }),
      ]);

      if (!leaderboardRes.ok || !statsRes.ok) {
        throw new Error("Failed to fetch leaderboard or stats");
      }

      const leaderboardData = await leaderboardRes.json();
      const statsData: UserStats = await statsRes.json();

      const formattedData = leaderboardData.map((entry: any) => {
        const emailPrefix = entry.userEmail.split("@")[0];
        const nameParts = emailPrefix.split(".");
        const formattedName = nameParts.map((part: string) => 
          part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        ).join(" ");
        
        return {
          id: entry.userEmail,
          name: formattedName,
          score: entry.totalPoints,
          userId: entry.userEmail,
          rank: entry.rank,
        };
      });

      setLeaderboard(formattedData);

      if (statsData) {
        setUserEntry({
          id: "current",
          name: "You",
          score: statsData.points,
          userId: "current",
          rank: statsData.rank,
        });
      }
    } catch (err) {
      console.error("Error fetching leaderboard:", err);
    } finally {
      setLoading(false);
      setTimeout(() => setIsVisible(true), 100);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 30000);
    
    // VISUAL MATCH: Generate floating artifacts matching dashboard page.tsx
    const coins = Array.from({ length: 25 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 10 + Math.random() * 10
    }));
    setFloatingCoins(coins);

    return () => clearInterval(interval);
  }, [fetchLeaderboard]);

  // VISUAL MATCH: Mouse tracking for Spotlight
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
        setMousePos({ x: event.clientX, y: event.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif flex items-center justify-center relative overflow-hidden">
        <div className="fixed inset-0 pointer-events-none z-0">
            <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
            </div>
        </div>
        <div className="relative z-10 text-center">
            <CustomSpinner />
            <p className="mt-6 text-[#E87A90] font-serif italic text-2xl animate-pulse tracking-widest uppercase">
                CONSULTING THE ANCIENT LEDGER...
            </p>
        </div>
      </div>
    );
  }

  const scores = leaderboard.map((e) => e.score);
  const currentMaxScore = scores.length ? Math.max(...scores) : 1;

  return (
    <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]">
      <BackgroundMusic/>
      {/* VISUAL MATCH: Spotlight Effect */}
      <div
        className="fixed pointer-events-none z-[8] transition-all duration-700 ease-out"
        style={{
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
            width: '600px',
            height: '600px',
            transform: 'translate(-50%, -50%)',
            background: `radial-gradient(
                circle,
                rgba(232, 122, 144, 0.15) 0%, 
                rgba(93, 186, 170, 0.1) 30%,
                transparent 70%
            )`,
            filter: 'blur(80px)',
        }}
      ></div>

      {/* VISUAL MATCH: Multi-layered background system */}
      <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
              <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
          </div>
          
          <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E87A90]/8 rounded-full blur-3xl animate-float-slow"></div>
              <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#5DBAAA]/8 rounded-full blur-3xl animate-float-slow-reverse"></div>
          </div>

          <div className="absolute inset-0 bg-noise opacity-[0.08] animate-grain"></div>

          {/* Falling Artifacts */}
          <div className="fixed inset-0 pointer-events-none z-[2] overflow-hidden">
              {floatingCoins.map(coin => (
                  <div
                      key={`falling-${coin.id}`}
                      className="absolute text-3xl opacity-20 brightness-75 grayscale-[0.5]"
                      style={{
                          left: `${coin.left}%`,
                          top: '-10%',
                          animation: `fall ${coin.duration}s linear infinite`,
                          animationDelay: `${coin.delay}s`
                      }}
                  >
                      {coin.id % 4 === 0 ? '📜' : coin.id % 4 === 1 ? '💎' : coin.id % 4 === 2 ? '🪙' : '🏆'}
                  </div>
              ))}
          </div>

          {/* Map Grid */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" viewBox="0 0 100 100">
              <defs>
                  <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E87A90" strokeWidth="0.5"/>
                  </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />
          </svg>
      </div>

      <DashNavbar />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        
        {/* VISUAL MATCH: Header with shimmer and underline */}
        <header className={`text-center mb-16 transition-all duration-1000 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'
        }`}>
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black mb-8 leading-tight">
            The{" "}
            <span className="relative inline-block pb-2 overflow-visible">
              Hall of Fame
   
              <svg className="absolute -bottom-2 left-0 w-full h-4 opacity-70" viewBox="0 0 180 25" fill="none">
                <path d="M10 20 Q90 5 170 20" stroke="#E87A90" strokeWidth="3" strokeLinecap="round" className="animate-draw-line" />
              </svg>
            </span>
          </h1>
          <p className="text-base sm:text-xl text-[#F5E6D3]/80 tracking-[0.4em] font-bold uppercase italic max-w-2xl mx-auto px-4">
            — Registry of Eternal Legends —
          </p>
        </header>


        {/* VISUAL MATCH: User Status Card (Parchment Style) */}
        {userEntry && (
          <div className="max-w-4xl mx-auto mb-20 animate-fadeInUp delay-300">
            <div className="relative bg-[#F5E6D3] text-[#3e2723] p-8 sm:p-10 shadow-[20px_20px_60px_rgba(0,0,0,0.5)] border-l-[12px] border-[#E87A90] transform -rotate-1 hover:rotate-0 transition-all duration-500 group">
              <div className="absolute inset-0 bg-parchment opacity-40"></div>
              <div className="absolute top-4 right-6 opacity-10 text-7xl group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">📜</div>
              
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="text-center md:text-left">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-[#8d6e63] mb-2 italic">Your Standing</h3>
                  <p className="text-4xl sm:text-5xl font-black italic text-[#3e2723] group-hover:text-[#E87A90] transition-colors">{userEntry.name}</p>
                </div>
                
                <div className="flex gap-8 sm:gap-16 items-center">
                  <div className="text-center group/stat">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#8d6e63] mb-1">Rank</p>
                    <p className="text-5xl font-black group-hover/stat:scale-110 transition-transform">#{userEntry.rank}</p>
                  </div>
                  <div className="w-px h-16 bg-[#8d6e63]/20"></div>
                  <div className="text-center group/stat">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#8d6e63] mb-1">Treasure</p>
                    <p className="text-5xl font-black text-[#b8860b] group-hover/stat:scale-110 transition-transform">{userEntry.score.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Shimmer on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E87A90]/10 to-transparent animate-shimmer-slow"></div>
              </div>
            </div>
          </div>
        )}

        {/* VISUAL MATCH: Podium (Updated Colors to Pink/Teal) */}
        {leaderboard.length >= 3 && (
          <div className="mb-24 px-4">
            <div className="flex flex-row justify-center items-end gap-2 sm:gap-10 max-w-5xl mx-auto">
              
              {/* 2nd Place: Teal Base */}
              <div className="flex flex-col items-center w-1/3 max-w-[220px] animate-fadeInUp delay-400">
                <div className="text-[#5DBAAA] mb-4 text-center">
                  <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-1 truncate w-full px-2">{leaderboard[1].name}</p>
                  <p className="text-xl sm:text-2xl font-black">{leaderboard[1].score}</p>
                </div>
                <div className="w-full h-32 sm:h-40 bg-gradient-to-b from-[#1a2520] to-[#0a1510] border-x-4 border-t-4 border-[#5DBAAA]/30 shadow-2xl relative group overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center text-6xl font-black text-[#5DBAAA]/5 group-hover:text-[#5DBAAA]/10 transition-colors">II</div>
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-4xl">🥈</div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#5DBAAA]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
              </div>

              {/* 1st Place: Pink/Rose Base */}
              <div className="flex flex-col items-center w-1/3 max-w-[260px] animate-fadeInUp delay-300">
                <div className="text-[#E87A90] mb-6 text-center">
                  <p className="text-xs sm:text-sm font-black uppercase tracking-[0.3em] mb-1 truncate w-full px-2">{leaderboard[0].name}</p>
                  <p className="text-3xl sm:text-4xl font-black drop-shadow-[0_0_15px_rgba(232,122,144,0.4)]">{leaderboard[0].score}</p>
                </div>
                <div className="w-full h-48 sm:h-64 bg-gradient-to-b from-[#2a1520] to-[#1a0a15] border-x-4 border-t-4 border-[#E87A90]/40 shadow-[0_0_60px_rgba(232,122,144,0.2)] relative group overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center text-8xl font-black text-[#E87A90]/5 group-hover:text-[#E87A90]/10 transition-colors">I</div>
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-6xl animate-bounce-slow">👑</div>
                  <div className="absolute inset-0 bg-shimmer pointer-events-none opacity-40"></div>
                </div>
              </div>

              {/* 3rd Place: Neutral Dark Base */}
              <div className="flex flex-col items-center w-1/3 max-w-[220px] animate-fadeInUp delay-500">
                <div className="text-[#F5E6D3]/60 mb-4 text-center">
                  <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-1 truncate w-full px-2">{leaderboard[2].name}</p>
                  <p className="text-xl sm:text-2xl font-black">{leaderboard[2].score}</p>
                </div>
                <div className="w-full h-24 sm:h-32 bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] border-x-4 border-t-4 border-[#F5E6D3]/10 shadow-2xl relative group overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center text-5xl font-black text-white/5">III</div>
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-4xl">🥉</div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* VISUAL MATCH: The Ledger Table (Glassmorphism Style) */}
        <div className="max-w-5xl mx-auto animate-fadeInUp delay-400">
          <div className="bg-gradient-to-br from-[#2a1520]/60 to-[#1a0a15]/80 backdrop-blur-xl border-2 border-[#E87A90]/15 rounded-lg overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.8)]">
            <div className="p-8 border-b border-[#E87A90]/10 flex justify-between items-center bg-[#1a0e0a]/40">
              <h2 className="text-2xl font-black text-[#E87A90] tracking-widest italic flex items-center gap-3">
                <HiTrendingUp className="w-6 h-6 animate-pulse" /> The Ancient Ledger
              </h2>
              <button 
                onClick={fetchLeaderboard} 
                className="p-2 hover:bg-[#E87A90]/10 rounded-full transition-colors group"
                title="Refresh Registry"
              >
                <span className={`text-xl inline-block ${loading ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-500"}`}>🔄</span>
              </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-[#1a0e0a]/80 text-[#E87A90]/60 text-[10px] uppercase tracking-[0.4em] font-black">
                            <th className="px-10 py-6">Rank</th>
                            <th className="px-10 py-6">Explorer</th>
                            <th className="px-10 py-6">Treasure</th>
                            <th className="px-10 py-6 hidden md:table-cell">Legend Status</th>
                        </tr>
                    </thead>
                    <tbody className="text-[#F5E6D3]/90">
                        {leaderboard.map((player) => {
                            const percentage = (player.score / currentMaxScore) * 100 || 0;
                            return (
                                <tr key={player.id} className="border-b border-[#E87A90]/5 hover:bg-[#E87A90]/5 transition-all duration-300 group">
                                    <td className="px-10 py-8 font-black text-2xl text-[#E87A90]/40 group-hover:text-[#E87A90] transition-colors">#{player.rank}</td>
                                    <td className="px-10 py-8 font-black tracking-tight italic text-xl group-hover:translate-x-2 transition-transform">{player.name}</td>
                                    <td className="px-10 py-8">
                                        <div className="flex flex-col">
                                            <span className="text-[#F5E6D3] font-black text-lg">{player.score.toLocaleString()}</span>
                                            <span className="text-[10px] text-[#E87A90]/50 uppercase tracking-widest font-bold">Total Points</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 hidden md:table-cell">
                                        <div className="flex items-center gap-4">
                                            <div className="flex-1 bg-black/40 h-2 rounded-full overflow-hidden relative border border-white/5 shadow-inner">
                                                <div 
                                                    className="h-full bg-gradient-to-r from-[#E87A90] to-[#5DBAAA] shadow-[0_0_10px_#E87A90] transition-all duration-1000 relative"
                                                    style={{ width: `${percentage}%` }}
                                                >
                                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-progress-shine"></div>
                                                </div>
                                            </div>
                                            <span className="text-xs font-black text-[#5DBAAA] opacity-60">{Math.round(percentage)}%</span>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
          </div>
        </div>

        {/* VISUAL MATCH: Footer Elements */}
        <div className="mt-24 flex justify-center gap-10 opacity-30">
            <div className="w-2 h-2 bg-[#E87A90] rounded-full animate-ping-slow"></div>
            <div className="w-2 h-2 bg-[#5DBAAA] rounded-full animate-ping-slow delay-300"></div>
            <div className="w-2 h-2 bg-[#F5E6D3] rounded-full animate-ping-slow delay-600"></div>
        </div>
      </main>

      <style jsx global>{`
        .bg-parchment {
            background-image: url("https://www.transparenttextures.com/patterns/old-map.png");
        }
        .bg-noise {
            background-image: url("https://www.transparenttextures.com/patterns/stardust.png");
        }

        @keyframes float-slow {
            0%, 100% { transform: translate(0, 0) scale(1); }
            50% { transform: translate(30px, -30px) scale(1.1); }
        }

        @keyframes float-slow-reverse {
            0%, 100% { transform: translate(0, 0) scale(1); }
            50% { transform: translate(-30px, 30px) scale(1.1); }
        }

        @keyframes fall {
            from { transform: translateY(-10vh) rotate(0deg); opacity: 0.3; }
            to { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }

        @keyframes grain {
            0%, 100% { transform: translate(0,0); }
            10% { transform: translate(-1%,-0.5%); }
            50% { transform: translate(-0.5%,0.5%); }
        }

        @keyframes shimmer-vintage {
            0% { background-position: -200% center; filter: brightness(0.9); }
            50% { filter: brightness(1.2); }
            100% { background-position: 200% center; filter: brightness(0.9); }
        }

        @keyframes draw-line {
            from { stroke-dasharray: 0 500; opacity: 0; }
            to { stroke-dasharray: 500 0; opacity: 1; }
        }

        @keyframes progress-shine {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(400%); }
        }

        @keyframes bounce-slow {
            0%, 100% { transform: translate(-50%, 0); }
            50% { transform: translate(-50%, -20px); }
        }

        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(40px); }
            to { opacity: 1; transform: translateY(0); }
        }

        @keyframes shimmer-slow {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(200%); }
        }

        .animate-float-slow { animation: float-slow 15s ease-in-out infinite; }
        .animate-float-slow-reverse { animation: float-slow-reverse 15s ease-in-out infinite; }
        .animate-grain { animation: grain 1.2s steps(4) infinite; }
        .animate-shimmer-vintage {
            background-size: 200% auto;
            animation: shimmer-vintage 5s linear infinite;
        }
        .animate-draw-line { animation: draw-line 2s ease-out 1.2s forwards; }
        .animate-progress-shine { animation: progress-shine 3s ease-in-out infinite; }
        .animate-bounce-slow { animation: bounce-slow 4s ease-in-out infinite; }
        .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-shimmer-slow { animation: shimmer-slow 4s linear infinite; }
        .animate-ping-slow { animation: ping-slow 4s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .animate-spin-slow { animation: spin 8s linear infinite; }

        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .delay-500 { animation-delay: 0.5s; }

        .bg-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          background-size: 200% 100%;
          animation: shimmer-slow 3s infinite linear;
        }

        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}