'use client';

import { Navbar, Dropdown } from "flowbite-react";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { FaRegUserCircle } from "react-icons/fa";

import { BACKEND } from "@/config";

export function DashNavbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [userType, setUserType] = useState(null);
    const [scrolled, setScrolled] = useState(false);

    // Track scroll for material depth transitions
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    /**
     * BACKEND LOGIC PRESERVED:
     * Authentication check and redirection paths remain untouched.
     */
    useEffect(() => {
        fetch(`${BACKEND}/api/verify-login`, {
            method: "GET",
            credentials: 'include',
        })
            .then((res) => res.json())
            .then(data => {
                if (data.login) {
                    setUserType(data.type);
                } else {
                    router.push('/');
                }
            })
            .catch((error) => {
                console.error("Discovery failed:", error);
                router.push('/');
            });
    }, [router]);

    const handleLogout = () => {
        window.location.href = `${BACKEND}/api/logout`;
    };

    return (
        <Navbar 
            fluid 
            className={`sticky top-0 z-[60] dashnav transition-all duration-500 border-b-2 ${
                scrolled 
                ? "py-2 border-[#E87A90]/50 shadow-[0_10px_40px_rgba(232,122,144,0.4)]" 
                : "py-4 border-[#E87A90]/30 shadow-none"
            }`}
            style={{ backgroundColor: '#2a1612', background: '#2a1612', zIndex: 60, position: 'sticky', top: 0, width: '100%' }}
        >
            <Navbar.Brand href={userType === 'club' ? '/clubdash' : '/userdash'}>
                <div className=" absolute group flex items-center ml-2 sm:ml-4">
                    {/* Glowing Aura behind logo - Pink & Teal */}
                    <div className="absolute -inset-3 bg-[#E87A90]/20 blur-xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    <div className="absolute -inset-2 bg-[#5DBAAA]/15 blur-lg rounded-full scale-125 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    <img
  src="/favicon.svg"
  className="mr-3 h-[80px]
             drop-shadow-[0_0_12px_rgba(232,122,144,0.6)]
             transition-all duration-500
             group-hover:rotate-12 group-hover:scale-110"
  alt="Felicity Logo"
/>

                    <span className="font-black relative italic tracking-widest text-2xl sm:text-3xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] animate-shimmer-text" style={{ fontFamily: 'Epical Comeback Personal Use, cursive' }}>
                        Felicity
                    </span>
                    <span className="font-black relative italic tracking-widest text-2xl sm:text-3xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] animate-shimmer-text">
                        '26
                    </span>
                </div>
            </Navbar.Brand>

            <div className="flex md:order-2 items-center gap-4 sm:gap-6 mr-2 sm:mr-4">
                {/* USER DROPDOWN: Styled as a Navigator Sigil */}
                <Dropdown
                    arrowIcon={false}
                    inline
                    label={
                        <div className="relative p-0.5 bg-gradient-to-br from-[#E87A90] via-[#F5E6D3] to-[#5DBAAA] rounded-full shadow-lg group active:scale-90 transition-transform">
                            <div className="bg-[#2a1612] rounded-full p-1 border border-black/50">
                                <FaRegUserCircle className="w-7 h-7 text-[#E87A90] group-hover:text-[#F5E6D3] transition-colors" />
                            </div>
                            <div className="absolute inset-0 bg-[#E87A90]/30 blur-md rounded-full opacity-0 group-hover:opacity-100 animate-pulse"></div>
                        </div>
                    }
                    className="bg-gradient-to-br from-[#F5E6D3] to-[#E8D4C8] border-2 border-[#E87A90]/50 rounded-none shadow-[20px_20px_60px_rgba(0,0,0,0.8)]"
                >
                    {/* ONLY CHANGE: Added overflow-hidden and dust particles */}
                    <div className="relative bg-gradient-to-br from-[#2a1520]/90 to-[#1a0a15]/90 px-6 py-4 border-b-2 border-[#E87A90]/40 overflow-hidden">
                        <div className="absolute inset-0 bg-parchment opacity-10"></div>
                        
                        {/* DUST PARTICLES ADDED */}
                        <div className="absolute inset-0 overflow-hidden opacity-20 pointer-events-none">
                            {[...Array(15)].map((_, i) => (
                                <div
                                    key={`nav-dust-header-${i}`}
                                    className="absolute rounded-full bg-[#F5E6D3]"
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
                        
                        <p className="relative text-[10px] font-black uppercase tracking-[0.3em] text-[#E87A90] mb-1">Status</p>
                        <p className="relative text-sm font-black italic text-[#F5E6D3] uppercase tracking-tighter">
                            {userType === 'club' ? 'Guild Master' : 'Treasure Hunter'}
                        </p>
                    </div>

                    {/* ONLY CHANGE: Added relative, overflow-hidden, parchment texture, and dust particles */}
                    <div className="relative p-2 space-y-1 bg-gradient-to-br from-[#F5E6D3] to-[#E8D4C8] overflow-hidden">
                        {/* PARCHMENT TEXTURE ADDED */}
                        <div className="absolute inset-0 bg-parchment opacity-30 pointer-events-none"></div>
                        
                        {/* DUST PARTICLES ADDED */}
                        <div className="absolute inset-0 overflow-hidden opacity-25 pointer-events-none">
                            {[...Array(20)].map((_, i) => (
                                <div
                                    key={`nav-dust-items-${i}`}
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
                        
                        {/* ONLY CHANGE: Added relative z-10 to keep items clickable */}
                        <Dropdown.Item onClick={handleLogout} className="dropdown-artifact text-red-700 hover:!bg-red-950/30 relative z-10">
                            💀 Logout
                        </Dropdown.Item>
                    </div>
                </Dropdown>

                <Navbar.Toggle className="text-[#E87A90] hover:bg-[#E87A90]/20 border-[#E87A90]/50 transition-colors" />
            </div>

            <Navbar.Collapse className="md:bg-transparent bg-[#2a1612]/95 backdrop-blur-sm p-4 md:p-0 rounded-b-xl border-x border-b border-[#E87A90]/30 md:border-0">
               <Navbar.Link 
                    href="/userdash"
                    className={`nav-rune relative py-3 md:py-0 text-[#F5E6D3] font-black uppercase tracking-[0.25em] text-xs transition-all duration-500 ${pathname === '/userdash' ? 'active-rune' : ''}`}
                >
                    <span className="flex items-center gap-2">
                        <span className="opacity-60 text-[10px]">💻</span>
                        Dashboard
                    </span>
                </Navbar.Link>
                <Navbar.Link 
                    href="/leaderboard"
                    className={`nav-rune relative py-3 md:py-0 text-[#F5E6D3] font-black uppercase tracking-[0.25em] text-xs transition-all duration-500 ${pathname === '/leaderboard' ? 'active-rune' : ''}`}
                >
                    <span className="flex items-center gap-2">
                        <span className="opacity-60 text-[10px]">👑</span>
                        Hall of Fame
                    </span>
                </Navbar.Link>
                
                <Navbar.Link 
                    href="/tasks"
                    className={`nav-rune relative py-3 md:py-0 text-[#F5E6D3] font-black uppercase tracking-[0.25em] text-xs transition-all duration-500 ${pathname === '/tasks' ? 'active-rune' : ''}`}
                >
                    <span className="flex items-center gap-2">
                        <span className="opacity-60 text-[10px]">⚔️</span>
                        Quest Board
                    </span>
                </Navbar.Link>

                {userType === 'club' && (
                    <Navbar.Link 
                        href="/admin"
                        className={`nav-rune relative py-3 md:py-0 text-[#F5E6D3] font-black uppercase tracking-[0.25em] text-xs transition-all duration-500 ${pathname === '/admin' ? 'active-rune' : ''}`}
                    >
                        <span className="flex items-center gap-2 text-[#5DBAAA]">
                            <span className="opacity-60 text-[10px]">🛡️</span>
                            Admin Sanctum
                        </span>
                    </Navbar.Link>
                )}
            </Navbar.Collapse>

            <style jsx global>{`
                /* SHIMMER TEXT ANIMATION */
                @keyframes shimmer-text {
                    0% { background-position: -200% center; }
                    100% { background-position: 200% center; }
                }
                
                .animate-shimmer-text {
                    background-size: 200% auto;
                    animation: shimmer-text 5s linear infinite;
                }

                /* DUST FLOAT ANIMATION - ADDED */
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

                /* MAGICAL RUNE ANIMATION - Pink & Teal Theme */
                .nav-rune {
                    text-shadow: 0 0 0px transparent;
                    position: relative;
                }
                
                .nav-rune:hover, .active-rune {
                    color: #E87A90 !important;
                    text-shadow: 0 0 12px rgba(232, 122, 144, 0.6), 0 0 20px rgba(93, 186, 170, 0.3);
                }

                .nav-rune::after {
                    content: '';
                    position: absolute;
                    bottom: -8px;
                    left: 50%;
                    width: 0;
                    height: 2px;
                    background: linear-gradient(90deg, #E87A90, #5DBAAA);
                    box-shadow: 0 0 15px #E87A90, 0 0 25px rgba(93, 186, 170, 0.5);
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    transform: translateX(-50%);
                }

                .nav-rune:hover::after, .active-rune::after {
                    width: 100%;
                }

                /* DROPDOWN ITEMS - Vintage Theme */
                .dropdown-artifact {
                    color: #3e2723 !important;
                    font-weight: 800 !important;
                    font-style: italic !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.1em !important;
                    font-size: 0.75rem !important;
                    transition: all 0.3s !important;
                    border-radius: 0 !important;
                    position: relative !important;
                    overflow: hidden !important;
                }
                
                .dropdown-artifact::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 0;
                    height: 100%;
                    width: 0;
                    background: linear-gradient(90deg, #E87A90, #5DBAAA);
                    opacity: 0.1;
                    transition: width 0.3s;
                }
                
                .dropdown-artifact:hover::before {
                    width: 100%;
                }
                
                .dropdown-artifact:hover {
                    background-color: rgba(232, 122, 144, 0.15) !important;
                    color: #E87A90 !important;
                    padding-left: 1.5rem !important;
                    box-shadow: inset 4px 0 0 #E87A90 !important;
                }

                /* Mobile Toggle - Vintage Style */
                button[data-testid="flowbite-navbar-toggle"] {
                    background: #2a1520 !important;
                    border-color: #E87A90 !important;
                }
                
                button[data-testid="flowbite-navbar-toggle"]:hover {
                    background: #3a2530 !important;
                }

                /* Parchment Background */
                .bg-parchment {
                    background-image: url("https://www.transparenttextures.com/patterns/old-map.png");
                }
            `}</style>
        </Navbar>
    );
}