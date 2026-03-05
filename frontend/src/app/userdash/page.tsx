'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BACKEND } from '@/config';
import { Spinner } from 'flowbite-react';
import { DashNavbar } from '@/components/DashNav';
import { HiMap, HiChartBar, HiClipboardList, HiShieldCheck, HiStar, HiClock, HiBadgeCheck } from 'react-icons/hi';
import BackgroundMusic from "@/components/BackgroundMusic";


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

export default function UserDashboard() {
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(false);
    const [userStats, setUserStats] = useState({
        points: 0,
        rank: 0,
        level: 'Novice Explorer',
        tasksCompleted: 0,
        tasksInProgress: 0,
        achievements: 0
    });
    const [floatingCoins, setFloatingCoins] = useState<Array<{ id: number; left: number; delay: number; duration: number }>>([]);
    const [recentActivity, setRecentActivity] = useState<Array<{
        time: string;
        action: string;
        type: string;
        points: number;
    }>>([]);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isVisible, setIsVisible] = useState(false);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
        
        // Generate coins only once with fixed values
        const coins = Array.from({ length: 25 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 8,
            duration: 10 + Math.random() * 10
        }));
        setFloatingCoins(coins);

        // Fade in content after loading
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, []); // Empty dependency array - only runs once

    // Mouse tracking for spotlight effect (matching signin page)
    const handleMouseMove = (event: MouseEvent) => {
        setMousePos({ x: event.clientX, y: event.clientY });
    };

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch(`${BACKEND}/api/verify-login`, {
                method: 'GET',
                credentials: 'include'
            });

            if (!response.ok) {
                if (response.status === 401) {
                    window.location.href = `${BACKEND}/api/login`;
                    return;
                }
                throw new Error('Auth check failed');
            }

            const data = await response.json();
            if (!data.login) {
                window.location.href = `${BACKEND}/api/login`;
                return;
            }

            await fetchUserStats();
            setLoading(false);
        } catch (error) {
            console.error('Auth check failed:', error);
            setAuthError(true);
            setLoading(false);
        }
    };

    const fetchUserStats = async () => {
        try {
            const [statsRes, tasksRes, submissionsRes] = await Promise.all([
                fetch(`${BACKEND}/api/my-points`, { method: 'GET', credentials: 'include' }),
                fetch(`${BACKEND}/api/tasks`, { method: 'GET', credentials: 'include' }),
                fetch(`${BACKEND}/api/my-submissions`, { method: 'GET', credentials: 'include' })
            ]);

            if (statsRes.ok) {
                const stats = await statsRes.json();
                setUserStats(prev => ({
                    ...prev,
                    points: stats.points || 0,
                    rank: stats.rank || 0
                }));
            }

            if (tasksRes.ok && submissionsRes.ok) {
                const tasks = await tasksRes.json();
                const submissions = await submissionsRes.json();
                
                const completed = submissions.filter((s: any) => s.status === 'approved').length;
                const inProgress = submissions.filter((s: any) => s.status === 'pending').length;
                
                setUserStats(prev => ({
                    ...prev,
                    tasksCompleted: completed,
                    tasksInProgress: inProgress,
                    achievements: Math.floor(completed / 3)
                }));

                const activities = submissions.slice(0, 4).map((sub: any) => ({
                    time: new Date(sub.submittedAt).toLocaleDateString(),
                    action: `Submitted task #${sub.taskId}`,
                    type: sub.status,
                    points: sub.status === 'approved' ? 100 : 0
                }));
                setRecentActivity(activities);
            }
        } catch (error) {
            console.error('Failed to fetch user stats:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden flex items-center justify-center selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]">
                {/* Matching signin page background */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                        <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                    </div>
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E87A90]/8 rounded-full blur-3xl animate-float-slow"></div>
                        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#5DBAAA]/8 rounded-full blur-3xl animate-float-slow-reverse"></div>
                    </div>
                    <div className="absolute inset-0 bg-noise opacity-[0.08] animate-grain"></div>
                </div>
                
                <div className="relative z-10 text-center">
                    <CustomSpinner />
                    <p className="mt-6 text-[#E87A90] font-serif italic text-2xl animate-pulse tracking-widest">
                        PREPARING YOUR EXPEDITION...
                    </p>
                </div>
            </div>
        );
    }

    if (authError) {
        return (
            <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]">
                {/* Matching signin page background */}
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                        <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                    </div>
                </div>
                
                <DashNavbar />
                <div className="container mx-auto px-4 py-8 relative z-10 flex items-center justify-center min-h-screen">
                    <div className="max-w-2xl w-full">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-[#E87A90]/50 to-[#5DBAAA]/50 rounded-sm opacity-40 blur group-hover:opacity-60 transition duration-500"></div>
                            <div className="relative bg-[#F5E6D3] text-[#3e2723] border-l-8 border-[#E87A90] rounded-sm p-8 w-full shadow-2xl">
                                <h3 className="text-2xl font-bold mb-4 text-[#E87A90] flex items-center gap-3">
                                    <span className="text-3xl">⚠️</span>
                                    AUTHENTICATION REQUIRED
                                </h3>
                                <p className="mb-6 leading-relaxed">You must prove your identity to access these ancient quests.</p>
                                <button 
                                    onClick={() => window.location.href = `${BACKEND}/api/login`}
                                    className="group relative px-8 py-4 bg-gradient-to-r from-[#5d4037] to-[#4a2c1f] border-2 border-[#E87A90]/50 text-[#F5E6D3] font-bold text-sm tracking-[0.25em] uppercase overflow-hidden shadow-[0_10px_40px_rgba(232,122,144,0.3)] hover:shadow-[0_15px_60px_rgba(232,122,144,0.5)] transition-all duration-500 active:scale-95 hover:scale-105"
                                >
                                    <span className="relative z-10">AUTHENTICATE NOW</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }


        
        {/* Small normal spotlight effect - positioned behind cards */}
    return (
        <div 
            className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]"
        >
        <BackgroundMusic />
            
            {/* Small normal spotlight effect - positioned behind cards */}
            <div
                className="fixed pointer-events-none z-[8] transition-all duration-700 ease-out"
                style={{
                    left: `${mousePos.x}px`,
                    top: `${mousePos.y}px`,
                    width: '400px',
                    height: '400px',
                    transform: 'translate(-50%, -50%)',
                    background: `radial-gradient(
                        circle,
                        rgba(232, 122, 144, 0.2) 0%, 
                        rgba(93, 186, 170, 0.15) 25%,
                        rgba(245, 230, 211, 0.08) 50%,
                        transparent 70%
                    )`,
                    filter: 'blur(60px)',
                }}
            ></div>
            
            {/* VINTAGE TREASURE HUNT BACKGROUND - matching signin page */}
            <div className="fixed inset-0 pointer-events-none z-0">
                {/* Vintage Parchment Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                    <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                </div>

                {/* Vintage Treasure Glows - Pink & Teal */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E87A90]/8 rounded-full blur-3xl animate-float-slow"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#5DBAAA]/8 rounded-full blur-3xl animate-float-slow-reverse"></div>
                    <div className="absolute top-1/2 right-1/3 w-80 h-80 bg-[#F5E6D3]/5 rounded-full blur-2xl animate-float-medium"></div>
                </div>

                {/* Aged Paper Grain */}
                <div className="absolute inset-0 bg-noise opacity-[0.08] animate-grain"></div>

                {/* Vintage Dust Particles - keeping original animation with emojis - fixed z-index */}
                <div className="fixed inset-0 pointer-events-none z-[2] overflow-hidden">
                    {floatingCoins.map(coin => (
                        <div
                            key={`falling-${coin.id}`}
                            className="absolute text-3xl opacity-30 brightness-75 grayscale-[0.5]"
                            style={{
                                left: `${coin.left}%`,
                                top: '-10%',
                                animation: `fall ${coin.duration}s linear infinite`,
                                animationDelay: `${coin.delay}s`
                            }}
                        >
                            {coin.id % 4 === 0 ? '🗺️' : coin.id % 4 === 1 ? '🧭' : coin.id % 4 === 2 ? '💰' : '⚔️'}
                        </div>
                    ))}
                </div>

                {/* Vintage Map Grid Lines */}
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

            {/* MAIN CONTENT */}
            <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-0">
                <div
                    className={`transition-all duration-1000 ease-out relative ${
                        isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-100 translate-y-[50px]'
                    }`}
                >
                    {/* HERO SECTION - Vintage Typography matching signin */}
                    <div className="mb-10 max-w-4xl mx-auto w-full text-center pt-8">
                        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black mb-6 leading-tight px-4 animate-slideDown">
                            Your{" "}
                            <span className="block mt-2 relative inline-block pb-2 leading-[1.3] overflow-visible animate-reveal-text">   Command Center
                                
                                <svg
                                    className="absolute -bottom-4 left-0 w-full h-4 opacity-70"
                                    viewBox="0 0 180 25"
                                    fill="none"
                                >
                                    <path
                                        d="M10 20 Q90 5 170 20"
                                        stroke="#E87A90"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        className="animate-draw-line"
                                    />
                                </svg>
                            </span>
                        </h1>

                        <p className="text-base sm:text-xl text-[#F5E6D3]/85 mb-8 max-w-2xl mx-auto px-4 leading-relaxed tracking-wide italic animate-fadeInUp delay-200">
                            "Track your legendary journey through the digital realm and claim your place among the greatest explorers."
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeInUp delay-300">
                        
                        {/* LEFT COLUMN: STATS SCROLL - restyled to match signin aesthetics */}
                        <div className="lg:col-span-1 space-y-8">
                            
                            {/* Main Stats Card - parchment style with dust texture */}
                            <div className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-[20px_20px_60px_rgba(0,0,0,0.5)] border-l-[12px] border-[#E87A90] transform -rotate-1 hover:rotate-0 transition-all duration-500 group hover:shadow-[25px_25px_80px_rgba(0,0,0,0.7)] animate-float-card">
                                {/* Parchment texture overlay */}
                                <div className="absolute inset-0 bg-parchment opacity-40"></div>
                                
                                {/* Dust particles texture */}
                                <div className="absolute inset-0 overflow-hidden opacity-30">
                                    {[...Array(20)].map((_, i) => (
                                        <div
                                            key={i}
                                            className="absolute rounded-full bg-[#5d4037]"
                                            style={{
                                                left: `${Math.random() * 100}%`,
                                                top: `${Math.random() * 100}%`,
                                                width: `${1 + Math.random() * 2}px`,
                                                height: `${1 + Math.random() * 2}px`,
                                                animation: `dustFloat ${8 + Math.random() * 4}s ease-in-out infinite`,
                                                animationDelay: `${Math.random() * 3}s`
                                            }}
                                        />
                                    ))}
                                </div>
                                
                                {/* Corner decorations */}
                                <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-[#E87A90]/30 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                                <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-[#E87A90]/30 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                                
                                {/* Decorative scroll icon */}
                                <div className="absolute top-4 right-4 opacity-10 text-6xl group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">📜</div>
                                
                                <div className="relative z-10">
                                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#8d6e63] mb-6 italic">Explorer Profile</h3>
                                    
                                    <div className="space-y-6">
                                        <div className="hover:translate-x-2 transition-transform duration-300 group/item">
                                            <p className="text-xs font-bold text-[#8d6e63] uppercase tracking-wider">Rank</p>
                                            <p className="text-5xl font-black animate-number-roll group-hover/item:text-[#E87A90] transition-colors duration-300">#{userStats.rank || '—'}</p>
                                        </div>
                                        
                                        <div className="w-full h-px bg-[#8d6e63]/20 group-hover:bg-[#E87A90]/40 transition-colors"></div>
                                        
                                        <div className="hover:translate-x-2 transition-transform duration-300 group/item">
                                            <p className="text-xs font-bold text-[#8d6e63] uppercase tracking-wider">Treasure Hoard</p>
                                            <p className="text-5xl font-black text-[#b8860b] animate-number-roll group-hover/item:scale-110 transition-transform duration-300">{userStats.points.toLocaleString()}</p>
                                        </div>
                                        
                                        <div className="w-full h-px bg-[#8d6e63]/20 group-hover:bg-[#5DBAAA]/40 transition-colors"></div>
                                        
                                        <div className="hover:translate-x-2 transition-transform duration-300 group/item">
                                            <p className="text-xs font-bold text-[#8d6e63] uppercase tracking-wider">Title</p>
                                            <p className="text-2xl font-black italic group-hover/item:text-[#5DBAAA] transition-colors duration-300">{userStats.level}</p>
                                        </div>
                                    </div>
                                    
                                    {/* Decorative bottom flourish */}
                                    <div className="mt-6 pt-4 border-t border-[#8d6e63]/10">
                                        <div className="flex justify-center gap-2 opacity-30 group-hover:opacity-60 transition-opacity">
                                            <div className="w-1 h-1 bg-[#E87A90] rounded-full animate-pulse-slow"></div>
                                            <div className="w-1 h-1 bg-[#5DBAAA] rounded-full animate-pulse-slow" style={{ animationDelay: '0.3s' }}></div>
                                            <div className="w-1 h-1 bg-[#b8860b] rounded-full animate-pulse-slow" style={{ animationDelay: '0.6s' }}></div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Shimmer effect on hover */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#E87A90]/10 to-transparent animate-shimmer-slow"></div>
                                </div>
                            </div>

                            {/* Quick Stats Grid - matching signin card style */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="group relative bg-gradient-to-bl from-[#1a2520]/70 to-[#0a1510]/70 backdrop-blur-lg p-6 border-2 border-[#5DBAAA]/15 rounded-lg shadow-2xl overflow-hidden transition-all duration-700 transform hover:-translate-y-2 hover:shadow-[0_20px_60px_rgba(93,186,170,0.25)] text-center">
                                    <div className="absolute inset-0 bg-gradient-to-bl from-[#5DBAAA]/0 to-[#5DBAAA]/0 group-hover:from-[#5DBAAA]/8 group-hover:to-transparent transition-all duration-700"></div>
                                    <div className="relative z-10">
                                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-300">🏆</div>
                                        <p className="text-3xl font-black text-[#5DBAAA] group-hover:text-[#6DD4BE] transition-colors">{userStats.tasksCompleted}</p>
                                        <p className="text-xs text-[#F5E6D3]/70 uppercase tracking-wider mt-1">Completed</p>
                                    </div>
                                </div>
                                <div className="group relative bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg p-6 border-2 border-[#E87A90]/15 rounded-lg shadow-2xl overflow-hidden transition-all duration-700 transform hover:-translate-y-2 hover:shadow-[0_20px_60px_rgba(232,122,144,0.25)] text-center">
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#E87A90]/0 to-[#E87A90]/0 group-hover:from-[#E87A90]/8 group-hover:to-transparent transition-all duration-700"></div>
                                    <div className="relative z-10">
                                        <div className="text-3xl mb-2 group-hover:rotate-12 transition-transform duration-300">⏳</div>
                                        <p className="text-3xl font-black text-[#E87A90] group-hover:text-[#F0949E] transition-colors">{userStats.tasksInProgress}</p>
                                        <p className="text-xs text-[#F5E6D3]/70 uppercase tracking-wider mt-1">In Progress</p>
                                    </div>
                                </div>
                            </div>

                            {/* Achievements Preview */}
                            <div className="group relative bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg p-6 border-2 border-[#E87A90]/15 rounded-lg shadow-2xl overflow-hidden transition-all duration-700 hover:border-[#E87A90]/40">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-[#E87A90] flex items-center gap-2 italic">
                                        <HiBadgeCheck className="w-4 h-4 animate-pulse" /> Achievements
                                    </h4>
                                    <span className="text-2xl font-black text-[#E87A90]">{userStats.achievements}</span>
                                </div>
                                <div className="flex gap-2 flex-wrap">
                                    {[...Array(5)].map((_, i) => (
                                        <div 
                                            key={i}
                                            className={`w-12 h-12 border-2 rounded flex items-center justify-center text-xl transition-all duration-300 ${
                                                i < userStats.achievements 
                                                    ? 'bg-[#E87A90]/20 border-[#E87A90]/40 hover:scale-125 hover:rotate-12 cursor-pointer' 
                                                    : 'bg-gray-800/40 border-gray-600/40 opacity-40 hover:opacity-60'
                                            }`}
                                        >
                                            {i < userStats.achievements ? ['🎯', '⚡', '💎', '🏆', '👑'][i] : '🔒'}
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>

                        {/* RIGHT COLUMN: ACTIONS & ACTIVITY */}
                        <div className="lg:col-span-2 space-y-8">
                            
                            {/* Action Cards Grid - matching signin feature cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                
                                {/* Quest Board Card */}
                                <button 
                                    onClick={() => router.push('/tasks')}
                                    className="group relative bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg p-8 border-2 border-[#E87A90]/15 rounded-lg shadow-2xl overflow-hidden transition-all duration-700 transform hover:-translate-y-4 hover:rotate-1 hover:shadow-[0_20px_60px_rgba(232,122,144,0.25)] text-left h-64"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#E87A90]/0 to-[#E87A90]/0 group-hover:from-[#E87A90]/8 group-hover:to-transparent transition-all duration-700"></div>
                                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#E87A90]/10 rounded-full blur-2xl group-hover:bg-[#E87A90]/15 transition-all duration-700"></div>
                                    
                                    <div className="relative z-10 h-full flex flex-col justify-between">
                                        <div className="text-[#E87A90] text-5xl mb-4 opacity-70 group-hover:opacity-100 transition-all duration-500 transform group-hover:scale-125 group-hover:-rotate-12">
                                            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                                            </svg>
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-[#E87A90] mb-3 italic tracking-widest uppercase drop-shadow-lg">
                                                The Trials
                                            </h3>
                                            <p className="text-[#F5E6D3]/85 leading-relaxed">
                                                Decipher complex riddles and navigate the digital labyrinth to amass your fortune.
                                            </p>
                                        </div>
                                    </div>
                                </button>

                                {/* Hall of Fame Card */}
                                <button 
                                    onClick={() => router.push('/leaderboard')}
                                    className="group relative bg-gradient-to-bl from-[#1a2520]/70 to-[#0a1510]/70 backdrop-blur-lg p-8 border-2 border-[#5DBAAA]/15 rounded-lg shadow-2xl overflow-hidden transition-all duration-700 transform hover:-translate-y-4 hover:-rotate-1 hover:shadow-[0_20px_60px_rgba(93,186,170,0.25)] text-left h-64"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-bl from-[#5DBAAA]/0 to-[#5DBAAA]/0 group-hover:from-[#5DBAAA]/8 group-hover:to-transparent transition-all duration-700"></div>
                                    <div className="absolute -top-10 -left-10 w-32 h-32 bg-[#5DBAAA]/10 rounded-full blur-2xl group-hover:bg-[#5DBAAA]/15 transition-all duration-700"></div>
                                    
                                    <div className="relative z-10 h-full flex flex-col justify-between">
                                        <div className="text-[#5DBAAA] text-5xl mb-4 opacity-70 group-hover:opacity-100 transition-all duration-500 transform group-hover:scale-125 group-hover:rotate-12">
                                            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
                                            </svg>
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-[#5DBAAA] mb-3 italic tracking-widest uppercase drop-shadow-lg">
                                                The Ledger
                                            </h3>
                                            <p className="text-[#F5E6D3]/85 leading-relaxed">
                                                Etch your name into the eternal scrolls and surpass the legends of the realm.
                                            </p>
                                        </div>
                                    </div>
                                </button>

                            </div>

                            {/* Progress Overview - parchment style with dust texture */}
                            <div className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-[20px_20px_60px_rgba(0,0,0,0.5)] border-l-[12px] border-[#5DBAAA] transform rotate-1 hover:rotate-0 transition-all duration-500 group hover:shadow-[25px_25px_80px_rgba(0,0,0,0.7)] animate-float-card-delayed">
                                {/* Parchment texture overlay */}
                                <div className="absolute inset-0 bg-parchment opacity-40"></div>
                                
                                {/* Dust particles texture */}
                                <div className="absolute inset-0 overflow-hidden opacity-30">
                                    {[...Array(20)].map((_, i) => (
                                        <div
                                            key={`progress-dust-${i}`}
                                            className="absolute rounded-full bg-[#5d4037]"
                                            style={{
                                                left: `${Math.random() * 100}%`,
                                                top: `${Math.random() * 100}%`,
                                                width: `${1 + Math.random() * 2}px`,
                                                height: `${1 + Math.random() * 2}px`,
                                                animation: `dustFloat ${8 + Math.random() * 4}s ease-in-out infinite`,
                                                animationDelay: `${Math.random() * 3}s`
                                            }}
                                        />
                                    ))}
                                </div>
                                
                                {/* Corner decorations */}
                                <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-[#5DBAAA]/30 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                                <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-[#5DBAAA]/30 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                                
                                {/* Decorative icon */}
                                <div className="absolute top-4 right-4 opacity-10 text-6xl group-hover:scale-125 group-hover:-rotate-12 transition-transform duration-500">📊</div>
                                
                                <div className="relative z-10">
                                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#5d4037] mb-6 flex items-center gap-2">
                                        <HiStar className="w-4 h-4 animate-spin-slow" /> Journey Progress
                                    </h3>
                                    
                                    <div className="space-y-4">
                                        <div>
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-sm font-bold group-hover:text-[#5DBAAA] transition-colors">Experience to Next Rank</span>
                                                <span className="text-lg font-black text-[#5d4037] group-hover:scale-110 transition-transform duration-300">{userStats.points}/1500</span>
                                            </div>
                                            <div className="w-full bg-black/20 h-3 rounded-full overflow-hidden relative shadow-inner">
                                                <div 
                                                    className="h-full bg-gradient-to-r from-[#E87A90] to-[#5DBAAA] shadow-[0_0_10px_#E87A90] transition-all duration-1000 relative overflow-hidden"
                                                    style={{ width: `${Math.min((userStats.points / 1500) * 100, 100)}%` }}
                                                >
                                                    <div className="absolute inset-0 bg-shimmer opacity-50"></div>
                                                    {/* Animated progress shine */}
                                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-progress-shine"></div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-black/10">
                                            <div className="text-center group/stat hover:scale-110 transition-transform duration-300">
                                                <div className="relative inline-block">
                                                    <p className="text-2xl font-black text-[#E87A90] group-hover/stat:text-[#F0949E] transition-colors">{userStats.tasksCompleted}</p>
                                                    <div className="absolute -inset-2 bg-[#E87A90]/10 rounded-full opacity-0 group-hover/stat:opacity-100 transition-opacity -z-10"></div>
                                                </div>
                                                <p className="text-[10px] uppercase tracking-wider text-[#5d4037]">Quests Done</p>
                                            </div>
                                            <div className="text-center group/stat hover:scale-110 transition-transform duration-300">
                                                <div className="relative inline-block">
                                                    <p className="text-2xl font-black text-[#5DBAAA] group-hover/stat:text-[#6DD4BE] transition-colors">{userStats.tasksInProgress}</p>
                                                    <div className="absolute -inset-2 bg-[#5DBAAA]/10 rounded-full opacity-0 group-hover/stat:opacity-100 transition-opacity -z-10"></div>
                                                </div>
                                                <p className="text-[10px] uppercase tracking-wider text-[#5d4037]">Ongoing</p>
                                            </div>
                                            <div className="text-center group/stat hover:scale-110 transition-transform duration-300">
                                                <div className="relative inline-block">
                                                    <p className="text-2xl font-black text-[#5d4037] group-hover/stat:text-[#b8860b] transition-colors">
                                                        {userStats.tasksCompleted > 0 ? Math.round((userStats.tasksCompleted / (userStats.tasksCompleted + userStats.tasksInProgress)) * 100) : 0}%
                                                    </p>
                                                    <div className="absolute -inset-2 bg-[#b8860b]/10 rounded-full opacity-0 group-hover/stat:opacity-100 transition-opacity -z-10"></div>
                                                </div>
                                                <p className="text-[10px] uppercase tracking-wider text-[#5d4037]">Success</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Shimmer effect on hover */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#5DBAAA]/10 to-transparent animate-shimmer-slow"></div>
                                </div>
                            </div>

                            {/* Activity Log - vintage styled */}
                            <div className="group relative bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg border-2 border-[#E87A90]/15 rounded-lg shadow-2xl overflow-hidden hover:border-[#E87A90]/40 transition-all duration-300">
                                <div className="p-6 border-b border-[#E87A90]/10 bg-[#1a0e0a]/50">
                                    <h2 className="text-xl font-black text-[#E87A90] tracking-widest italic flex items-center gap-2">
                                        <HiClipboardList className="w-5 h-5" /> Recent Activity
                                    </h2>
                                </div>

                                <div className="p-6 space-y-4">
                                    {recentActivity.length > 0 ? (
                                        recentActivity.map((activity, index) => (
                                            <div 
                                                key={index}
                                                className="border-l-4 border-[#E87A90]/30 pl-4 py-2 hover:border-[#E87A90] transition-colors group/item"
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <p className="text-xs text-[#F5E6D3]/50 flex items-center gap-2">
                                                            <HiClock className="w-3 h-3" /> {activity.time}
                                                        </p>
                                                        <p className="text-sm font-bold text-[#F5E6D3]/85 mt-1 group-hover/item:text-[#E87A90] transition-colors">
                                                            {activity.action}
                                                        </p>
                                                    </div>
                                                    {activity.points > 0 && (
                                                        <span className="bg-[#E87A90]/10 px-3 py-1 rounded-full text-[#E87A90] font-bold text-xs ml-4 border border-[#E87A90]/20">
                                                            +{activity.points}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 text-[#F5E6D3]/40">
                                            <p className="text-sm italic">No recent activity. Start your first quest!</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Status Banner - matching activity card style */}
                            <div className="group relative bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg border-2 border-[#5DBAAA]/15 rounded-lg shadow-2xl overflow-hidden hover:border-[#5DBAAA]/40 transition-all duration-300 animate-fadeInUp delay-400">
                                <div className="absolute inset-0 bg-gradient-to-br from-[#5DBAAA]/0 to-[#5DBAAA]/0 group-hover:from-[#5DBAAA]/8 group-hover:to-transparent transition-all duration-700"></div>
                                <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#5DBAAA]/10 rounded-full blur-2xl group-hover:bg-[#5DBAAA]/15 transition-all duration-700"></div>
                                
                                <div className="relative z-10 p-8">
                                    <div className="flex flex-col md:flex-row items-center gap-6">
                                        <div className="relative flex-shrink-0">
                                            <div className="w-20 h-20 border-4 border-[#5DBAAA]/50 rounded-full flex items-center justify-center group-hover:border-[#5DBAAA] transition-colors duration-300">
                                                <HiShieldCheck className="w-10 h-10 text-[#5DBAAA] group-hover:scale-110 transition-transform duration-300" />
                                            </div>
                                            <div className="absolute inset-0 bg-[#5DBAAA]/20 blur-xl rounded-full animate-pulse"></div>
                                        </div>
                                        <div className="flex-1 text-center md:text-left">
                                            <h4 className="text-xl font-black italic uppercase text-[#5DBAAA] mb-2 tracking-wider">Explorer Status: Active</h4>
                                            <p className="text-[#F5E6D3]/85 font-bold italic text-sm leading-relaxed">
                                                Your connection to the Guild is secure. The ancient scrolls await your discovery. Continue your journey and claim glory!
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Decorative corner elements */}
                                <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#5DBAAA]/20 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                                <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#5DBAAA]/20 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                            </div>

                        </div>
                    </div>

                    {/* Decorative Vintage Elements - matching signin page */}
                    <div className="mt-20 flex justify-center gap-8 opacity-30">
                        <div className="w-2 h-2 bg-[#E87A90] rounded-full animate-ping-slow"></div>
                        <div className="w-2 h-2 bg-[#5DBAAA] rounded-full animate-ping-slow delay-300"></div>
                        <div className="w-2 h-2 bg-[#F5E6D3] rounded-full animate-ping-slow delay-600"></div>
                    </div>
                </div>
            </main>

            <style jsx global>{`
                /* VISUAL CHANGES: All animations and styles below match the signin page aesthetic */
                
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

                @keyframes float-medium {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50% { transform: translate(20px, 20px) scale(1.05); }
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

                @keyframes dustFloat {
                    0%, 100% { 
                        transform: translate(0, 0) scale(1); 
                        opacity: 0.3;
                    }
                    33% { 
                        transform: translate(10px, -15px) scale(1.2); 
                        opacity: 0.6;
                    }
                    66% { 
                        transform: translate(-8px, -8px) scale(0.9); 
                        opacity: 0.4;
                    }
                }

                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(40px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-50px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes reveal-text {
                    from {
                        clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
                    }
                    to {
                        clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
                    }
                }

                @keyframes draw-line {
                    from {
                        stroke-dasharray: 0 500;
                        opacity: 0;
                    }
                    to {
                        stroke-dasharray: 500 0;
                        opacity: 1;
                    }
                }

                @keyframes grain {
                    0%, 100% { transform: translate(0,0); }
                    10% { transform: translate(-1%,-0.5%); }
                    30% { transform: translate(0.5%,1%); }
                    50% { transform: translate(-0.5%,0.5%); }
                }

                @keyframes shimmer-vintage {
                    0% {
                        background-position: -200% center;
                        filter: brightness(0.9);
                    }
                    50% {
                        filter: brightness(1.2);
                    }
                    100% {
                        background-position: 200% center;
                        filter: brightness(0.9);
                    }
                }

                @keyframes ping-slow {
                    0% {
                        transform: scale(1);
                        opacity: 0.8;
                    }
                    50%, 100% {
                        transform: scale(2.5);
                        opacity: 0;
                    }
                }

                @keyframes shimmer {
                    from { transform: translateX(-100%) skewX(-15deg); }
                    to { transform: translateX(200%) skewX(-15deg); }
                }

                @keyframes shimmer-slow {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(200%); }
                }

                @keyframes float-card {
                    0%, 100% { 
                        transform: translateY(0) rotate(-1deg); 
                    }
                    50% { 
                        transform: translateY(-8px) rotate(-1deg); 
                    }
                }

                @keyframes float-card-delayed {
                    0%, 100% { 
                        transform: translateY(0) rotate(1deg); 
                    }
                    50% { 
                        transform: translateY(-8px) rotate(1deg); 
                    }
                }

                @keyframes number-roll {
                    0% { 
                        transform: translateY(0);
                        filter: blur(0);
                    }
                    50% { 
                        transform: translateY(-5px);
                        filter: blur(2px);
                    }
                    100% { 
                        transform: translateY(0);
                        filter: blur(0);
                    }
                }

                @keyframes pulse-slow {
                    0%, 100% { 
                        opacity: 0.3;
                        transform: scale(1);
                    }
                    50% { 
                        opacity: 0.8;
                        transform: scale(1.2);
                    }
                }

                @keyframes progress-shine {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(400%); }
                }

                .animate-float-slow { animation: float-slow 15s ease-in-out infinite; }
                .animate-float-slow-reverse { animation: float-slow-reverse 15s ease-in-out infinite; }
                .animate-float-medium { animation: float-medium 12s ease-in-out infinite; }
                .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-slideDown { animation: slideDown 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-reveal-text { animation: reveal-text 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; }
                .animate-draw-line { animation: draw-line 2s ease-out 1.2s forwards; }
                .animate-grain { animation: grain 1.2s steps(4) infinite; }
                .animate-shimmer-vintage {
                    background-size: 200% auto;
                    animation: shimmer-vintage 5s linear infinite;
                }
                .animate-ping-slow { animation: ping-slow 4s cubic-bezier(0, 0, 0.2, 1) infinite; }
                .animate-spin-slow { animation: spin 8s linear infinite; }
                .animate-float-card { animation: float-card 6s ease-in-out infinite; }
                .animate-float-card-delayed { animation: float-card-delayed 6s ease-in-out infinite 0.5s; }
                .animate-number-roll { animation: number-roll 0.8s ease-in-out; }
                .animate-pulse-slow { animation: pulse-slow 3s ease-in-out infinite; }
                .animate-shimmer-slow { animation: shimmer-slow 4s linear infinite; }
                .animate-progress-shine { animation: progress-shine 2.5s ease-in-out infinite; }

                .delay-200 { animation-delay: 0.2s; }
                .delay-300 { animation-delay: 0.3s; }
                .delay-400 { animation-delay: 0.4s; }

                .bg-shimmer {
                    background: linear-gradient(90deg, transparent, rgba(232,122,144,0.3), transparent);
                    background-size: 200% 100%;
                    animation: shimmer 3s infinite linear;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}