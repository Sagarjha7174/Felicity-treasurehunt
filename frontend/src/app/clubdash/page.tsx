"use client";

import React, { useState, useEffect } from 'react';
import { Spinner } from 'flowbite-react';
import { DashNavbar } from '@/components/DashNav';
import { BACKEND } from '@/config';
import Link from 'next/link';
import { HiChartPie, HiUsers, HiCalendar, HiCollection, HiChartBar, HiClipboardList, HiStar, HiClock, HiLightningBolt } from 'react-icons/hi';

interface Event {
    name: string;
    ownerEmail: string;
    displayContent: string;
    formExpressions: string;
    registrationAllowed: number;
}

interface Response {
    id: number;
    userEmail: string;
    eventName: string;
    responseJson: string;
    lastUpdate: string;
}

// Updated Spinner to match User Dashboard Reference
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

export default function ClubDashboard() {
    // PRESERVED LOGIC: Keep all existing states and data fetching
    const [events, setEvents] = useState<Event[]>([]);
    const [loadingEvents, setLoadingEvents] = useState(true);
    const [activeTab, setActiveTab] = useState(0);
    const [floatingCoins, setFloatingCoins] = useState<Array<{id: number, left: number, delay: number, duration: number}>>([]);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isVisible, setIsVisible] = useState(false);

    const totalEvents = events.length;
    const activeEvents = events.filter(event => event.registrationAllowed).length;
    const closedEvents = events.filter(event => !event.registrationAllowed).length;

    useEffect(() => {
        // PRESERVED API CALL: Existing backend integration
        fetch(`${BACKEND}/api/getClubEvents`, {
            method: "GET",
            credentials: "include",
        })
        .then((res) => res.json())
        .then((data: Event[]) => {
            setEvents(data);
            setLoadingEvents(false);
        })
        .catch((error) => {
            console.error("Error fetching events:", error);
            setLoadingEvents(false);
        });

        const coins = Array.from({ length: 20 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 8,
            duration: 10 + Math.random() * 10
        }));
        setFloatingCoins(coins);

        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    // Spotlight effect mouse tracking
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]">
            
            {/* REFERENCE THEME LAYER: Spotlight, Parchment, and Grain */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div
                    className="fixed pointer-events-none z-[8] transition-all duration-700 ease-out"
                    style={{
                        left: `${mousePos.x}px`,
                        top: `${mousePos.y}px`,
                        width: '500px',
                        height: '500px',
                        transform: 'translate(-50%, -50%)',
                        background: `radial-gradient(circle, rgba(232, 122, 144, 0.15) 0%, rgba(93, 186, 170, 0.1) 30%, transparent 70%)`,
                        filter: 'blur(80px)',
                    }}
                ></div>

                <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                    <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                </div>

                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E87A90]/5 rounded-full blur-3xl animate-float-slow"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#5DBAAA]/5 rounded-full blur-3xl animate-float-slow-reverse"></div>
                </div>

                <div className="absolute inset-0 bg-noise opacity-[0.08] animate-grain"></div>

                {floatingCoins.map(coin => (
                    <div key={coin.id} className="absolute text-3xl opacity-20 brightness-75 grayscale-[0.5]"
                        style={{
                            left: `${coin.left}%`,
                            top: '-10%',
                            animation: `fall ${coin.duration}s linear infinite`,
                            animationDelay: `${coin.delay}s`
                        }}
                    >
                        {coin.id % 4 === 0 ? '🗺️' : coin.id % 4 === 1 ? '🧭' : coin.id % 4 === 2 ? '💰' : '📜'}
                    </div>
                ))}
            </div>

            <DashNavbar />
            
            <div className={`relative z-10 p-4 sm:p-8 max-w-7xl mx-auto transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                
                {/* UPDATED HEADER: Matches Reference "Command Center" style */}
                <header className="text-center mb-16 pt-10">
                    <h1 className="text-4xl sm:text-6xl md:text-7xl font-black mb-6 leading-tight animate-slideDown">
                        Guild{" "}
                        <span className="block mt-2 relative inline-block pb-2 leading-[1.3] overflow-visible animate-reveal-text">
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E87A90] via-[#F5E6D3] to-[#5DBAAA] drop-shadow-2xl italic animate-shimmer-vintage">
                                Hall HQ
                            </span>
                            <svg className="absolute -bottom-4 left-0 w-full h-4 opacity-70" viewBox="0 0 180 25" fill="none">
                                <path d="M10 20 Q90 5 170 20" stroke="#E87A90" strokeWidth="3" strokeLinecap="round" className="animate-draw-line" />
                            </svg>
                        </span>
                    </h1>
                    <p className="text-base sm:text-xl text-[#F5E6D3]/85 max-w-2xl mx-auto italic tracking-wide animate-fadeInUp delay-200">
                        "Oversee the grand strategy of your gatherings and monitor the legends of the realm."
                    </p>
                </header>

                {/* UPDATED STATS: Matches Reference Rotated Parchment Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    <div className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-2xl border-l-[10px] border-[#5DBAAA] transform -rotate-1 hover:rotate-0 transition-all duration-500 group animate-float-card">
                        <div className="absolute inset-0 bg-parchment opacity-40"></div>
                        <div className="relative z-10">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d6e63] mb-2 italic">Total Chronicles</p>
                            <p className="text-5xl font-black text-[#5d4037] group-hover:text-[#5DBAAA] transition-colors">{totalEvents}</p>
                            <div className="absolute top-4 right-4 opacity-10 text-6xl group-hover:scale-125 transition-transform">📜</div>
                        </div>
                    </div>

                    <div className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-2xl border-l-[10px] border-[#E87A90] transform rotate-1 hover:rotate-0 transition-all duration-500 group animate-float-card-delayed">
                        <div className="absolute inset-0 bg-parchment opacity-40"></div>
                        <div className="relative z-10">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d6e63] mb-2 italic">Burning Quests</p>
                            <p className="text-5xl font-black text-[#5d4037] group-hover:text-[#E87A90] transition-colors">{activeEvents}</p>
                            <div className="absolute top-4 right-4 opacity-10 text-6xl group-hover:scale-125 transition-transform">🔥</div>
                        </div>
                    </div>

                    <div className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-2xl border-l-[10px] border-purple-600/40 transform -rotate-1 hover:rotate-0 transition-all duration-500 group animate-float-card">
                        <div className="absolute inset-0 bg-parchment opacity-40"></div>
                        <div className="relative z-10">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d6e63] mb-2 italic">Archived Lore</p>
                            <p className="text-5xl font-black text-[#5d4037] group-hover:text-purple-600 transition-colors">{closedEvents}</p>
                            <div className="absolute top-4 right-4 opacity-10 text-6xl group-hover:scale-125 transition-transform">📅</div>
                        </div>
                    </div>
                </div>

                {/* QUICK ACTIONS: Styled like Reference Button */}
                <div className="flex justify-center mb-16">
                    <Link href="/admin">
                        <button className="group relative px-10 py-5 bg-gradient-to-r from-[#2a1520] to-[#1a0a15] border-2 border-[#E87A90]/40 text-[#F5E6D3] font-bold tracking-[0.3em] uppercase overflow-hidden shadow-[0_0_40px_rgba(232,122,144,0.15)] hover:shadow-[0_0_60px_rgba(232,122,144,0.3)] transition-all duration-500 hover:scale-105 active:scale-95">
                            <span className="relative z-10 flex items-center gap-3">
                                <HiLightningBolt className="text-xl text-[#E87A90] animate-pulse" />
                                ELDER COUNCIL GATEWAY
                            </span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E87A90]/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                        </button>
                    </Link>
                </div>

                {/* UPDATED TABBED CONTENT: Glassmorphic Container matching Activity Log */}
                <div className="bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg border-2 border-[#E87A90]/15 rounded-lg overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)] mb-20">
                    <div className="border-b border-[#E87A90]/10 bg-[#1a0e0a]/50 flex">
                        <button
                            onClick={() => setActiveTab(0)}
                            className={`flex-1 px-8 py-6 font-black tracking-[0.2em] text-xs uppercase transition-all flex items-center justify-center gap-2 ${
                                activeTab === 0 
                                    ? 'text-[#E87A90] bg-[#E87A90]/5 border-b-2 border-[#E87A90]' 
                                    : 'text-[#F5E6D3]/40 hover:text-[#F5E6D3] hover:bg-white/5'
                            }`}
                        >
                            <HiCollection className="text-lg" /> Events Ledger
                        </button>
                        <button
                            onClick={() => setActiveTab(1)}
                            className={`flex-1 px-8 py-6 font-black tracking-[0.2em] text-xs uppercase transition-all flex items-center justify-center gap-2 ${
                                activeTab === 1 
                                    ? 'text-[#5DBAAA] bg-[#5DBAAA]/5 border-b-2 border-[#5DBAAA]' 
                                    : 'text-[#F5E6D3]/40 hover:text-[#F5E6D3] hover:bg-white/5'
                            }`}
                        >
                            <HiChartBar className="text-lg" /> Strategy Analysis
                        </button>
                    </div>

                    {/* EVENTS OVERVIEW TAB: Updated Grid with Reference Cards Style */}
                    {activeTab === 0 && (
                        <div className="p-8">
                            {loadingEvents ? (
                                <div className="flex flex-col items-center justify-center py-20">
                                    <CustomSpinner />
                                    <p className="mt-6 text-[#E87A90] font-serif italic text-xl animate-pulse tracking-widest uppercase">
                                        Decoding Scrolls...
                                    </p>
                                </div>
                            ) : events.length === 0 ? (
                                <div className="text-center py-24 border-2 border-dashed border-[#E87A90]/10 rounded-lg">
                                    <div className="text-6xl mb-6 opacity-30">📭</div>
                                    <h3 className="text-3xl font-black text-[#F5E6D3]/80 mb-4 tracking-tighter">
                                        THE LEDGER IS EMPTY
                                    </h3>
                                    <p className="text-[#F5E6D3]/50 mb-10 italic max-w-sm mx-auto">
                                        "A kingdom with no gatherings is a kingdom in slumber. Wake the guild."
                                    </p>
                                    <Link href="/admin">
                                        <button className="px-8 py-4 bg-[#E87A90]/10 border border-[#E87A90]/30 text-[#E87A90] font-bold text-xs tracking-widest hover:bg-[#E87A90]/20 transition-all rounded-sm uppercase">
                                            Found First Event
                                        </button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                    {events.map((event, index) => (
                                        <div key={index} className="group relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-xl border-l-8 border-[#5DBAAA] transform transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(93,186,170,0.2)]">
                                            <div className="absolute inset-0 bg-parchment opacity-30"></div>
                                            <div className="relative z-10">
                                                <div className="flex justify-between items-start mb-6">
                                                    <h3 className="text-2xl font-black leading-tight flex-1 italic tracking-tight uppercase group-hover:text-[#5DBAAA] transition-colors">
                                                        {event.name}
                                                    </h3>
                                                </div>
                                                
                                                <div className="space-y-4 mb-8">
                                                    <div className="flex items-center text-xs font-bold uppercase tracking-widest text-[#8d6e63]">
                                                        <HiUsers className="mr-2" /> {event.ownerEmail.split('@')[0]}
                                                    </div>
                                                    <p className="text-[#5d4037] text-sm leading-relaxed italic opacity-80">
                                                        "{event.displayContent}"
                                                    </p>
                                                    <div className={`inline-block px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                                                        event.registrationAllowed 
                                                            ? 'bg-green-600/10 text-green-700 border border-green-600/20' 
                                                            : 'bg-red-600/10 text-red-700 border border-red-600/20'
                                                    }`}>
                                                        {event.registrationAllowed ? '● Active Realm' : '○ Sealed Portal'}
                                                    </div>
                                                </div>
                                                
                                                <Link href={`/responses?eventName=${encodeURIComponent(event.name)}`}>
                                                    <button className="w-full group/btn px-4 py-4 bg-[#3e2723] text-[#F5E6D3] font-bold text-xs tracking-[0.2em] uppercase hover:bg-[#5d4037] transition-all flex items-center justify-center gap-2">
                                                        VIEW RESPONSES <HiStar className="group-hover/btn:rotate-12 transition-transform" />
                                                    </button>
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ANALYTICS TAB: Updated with Reference Table styling */}
                    {activeTab === 1 && (
                        <div className="p-8">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-[#1a0e0a] text-[#E87A90]/60 text-[10px] uppercase tracking-[0.4em]">
                                            <th className="px-10 py-6 border-b border-[#E87A90]/10">Epic Name</th>
                                            <th className="px-10 py-6 text-center border-b border-[#E87A90]/10">Gate Status</th>
                                            <th className="px-10 py-6 text-center border-b border-[#E87A90]/10">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-[#F5E6D3]/80">
                                        {events.length > 0 ? events.map((event, index) => (
                                            <tr key={index} className="border-b border-white/5 hover:bg-[#E87A90]/5 transition-colors group/row">
                                                <td className="px-10 py-8">
                                                    <div className="flex items-center">
                                                        <div className={`w-3 h-3 rounded-full mr-4 animate-pulse ${event.registrationAllowed ? 'bg-[#5DBAAA]' : 'bg-[#E87A90]'}`}></div>
                                                        <span className="font-bold tracking-tight text-lg group-hover/row:translate-x-2 transition-transform">{event.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-8 text-center">
                                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase ${
                                                        event.registrationAllowed 
                                                            ? 'bg-[#5DBAAA]/10 border border-[#5DBAAA]/20 text-[#5DBAAA]' 
                                                            : 'bg-[#E87A90]/10 border border-[#E87A90]/20 text-[#E87A90]'
                                                    }`}>
                                                        {event.registrationAllowed ? 'Active' : 'Closed'}
                                                    </span>
                                                </td>
                                                <td className="px-10 py-8 text-center">
                                                    <Link href={`/responses?eventName=${encodeURIComponent(event.name)}`}>
                                                        <button className="px-6 py-3 bg-[#E87A90]/10 border border-[#E87A90]/20 text-[#E87A90] font-black text-[10px] tracking-[0.3em] uppercase hover:bg-[#E87A90] hover:text-[#1a0e0a] transition-all shadow-[0_0_15px_rgba(232,122,144,0.1)]">
                                                            ANALYTICS
                                                        </button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={3} className="px-10 py-24 text-center text-[#F5E6D3]/30">
                                                    <HiChartBar className="mx-auto text-5xl mb-4 opacity-20" />
                                                    No chronicles available for analysis.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Status Footer Element - matches Reference Banner style */}
                <div className="group relative bg-gradient-to-br from-[#1a2520]/70 to-[#0a1510]/70 backdrop-blur-lg border-2 border-[#5DBAAA]/15 rounded-lg shadow-2xl p-10 mb-20">
                    <div className="flex flex-col md:flex-row items-center gap-10">
                        <div className="relative">
                            <div className="w-20 h-20 border-4 border-[#5DBAAA]/30 rounded-full flex items-center justify-center group-hover:border-[#5DBAAA] transition-all">
                                <HiStar className="w-10 h-10 text-[#5DBAAA] animate-spin-slow" />
                            </div>
                            <div className="absolute inset-0 bg-[#5DBAAA]/20 blur-xl rounded-full animate-pulse"></div>
                        </div>
                        <div className="text-center md:text-left">
                            <h4 className="text-xl font-black italic uppercase text-[#5DBAAA] mb-3 tracking-[0.2em]">Council Connection Verified</h4>
                            <p className="text-[#F5E6D3]/70 font-bold italic text-sm leading-relaxed max-w-2xl">
                                "As the master of this guild hall, your scrolls are synchronized with the eternal ledger. May your gatherings be legendary and your insights profound."
                            </p>
                        </div>
                    </div>
                    {/* Decorative corner elements */}
                    <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#5DBAAA]/20"></div>
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#5DBAAA]/20"></div>
                </div>
            </div>

            <style jsx global>{`
                .bg-parchment {
                    background-image: url("https://www.transparenttextures.com/patterns/old-map.png");
                }

                .bg-noise {
                    background-image: url("https://www.transparenttextures.com/patterns/stardust.png");
                }

                @keyframes fall {
                    from { 
                        transform: translateY(-10vh) rotate(0deg); 
                        opacity: 0.3;
                    }
                    to { 
                        transform: translateY(110vh) rotate(360deg); 
                        opacity: 0;
                    }
                }

                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-50px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @keyframes reveal-text {
                    from { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
                    to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
                }

                @keyframes draw-line {
                    from { stroke-dasharray: 0 500; opacity: 0; }
                    to { stroke-dasharray: 500 0; opacity: 1; }
                }

                @keyframes grain {
                    0%, 100% { transform: translate(0,0); }
                    10% { transform: translate(-1%,-0.5%); }
                    30% { transform: translate(0.5%,1%); }
                    50% { transform: translate(-0.5%,0.5%); }
                }

                @keyframes shimmer-vintage {
                    0% { background-position: -200% center; filter: brightness(0.9); }
                    50% { filter: brightness(1.2); }
                    100% { background-position: 200% center; filter: brightness(0.9); }
                }

                @keyframes float-slow {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(30px, -30px) scale(1.1); }
                }

                @keyframes float-slow-reverse {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(-30px, 30px) scale(1.1); }
                }

                @keyframes float-card {
                    0%, 100% { transform: translateY(0) rotate(-1deg); }
                    50% { transform: translateY(-10px) rotate(-1deg); }
                }

                @keyframes float-card-delayed {
                    0%, 100% { transform: translateY(0) rotate(1deg); }
                    50% { transform: translateY(-10px) rotate(1deg); }
                }

                .animate-spin-slow { animation: spin 8s linear infinite; }
                .animate-slideDown { animation: slideDown 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-reveal-text { animation: reveal-text 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; }
                .animate-draw-line { animation: draw-line 2s ease-out 1.2s forwards; }
                .animate-grain { animation: grain 1.2s steps(4) infinite; }
                .animate-shimmer-vintage {
                    background-size: 200% auto;
                    animation: shimmer-vintage 5s linear infinite;
                }
                .animate-float-card { animation: float-card 6s ease-in-out infinite; }
                .animate-float-card-delayed { animation: float-card-delayed 6s ease-in-out infinite 0.5s; }
                .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .delay-200 { animation-delay: 0.2s; }
            `}</style>
        </div>
    );
}