'use client';

import React from 'react';
import { Navbar } from "flowbite-react";

/**
 * CustomNavbar
 * Re-styled to match the Command Center (Pink/Teal/Vintage) aesthetic.
 */
export function CustomNavbar() {
    return (
        <Navbar 
            fluid 
              className="fixed top-0 w-full z-[100] navbar border-b border-[#E87A90]/20 shadow-[0_4px_30px_rgba(0,0,0,0.6)] px-4 sm:px-10 py-5 transition-all duration-500"
              style={{ backgroundColor: '#2a1612', background: '#2a1612', zIndex: 100, position: 'fixed', top: 0, width: '100%' }}
        >
            <Navbar.Brand href="/">
                {/* BRAND ARTIFACT - Matching the Hero Typography */}
                <div className="relative group flex items-center">
                    <div className="absolute inset-0 bg-[#E87A90]/20 blur-2xl rounded-full scale-150 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    
                    {/* Placeholder for Logo - Using a glow effect */}
                    <div className="mr-4 relative">
                        <div className="w-10 h-10 border-2 border-[#5DBAAA]/40 rounded-full flex items-center justify-center group-hover:border-[#5DBAAA] transition-all duration-500 group-hover:rotate-[360deg]">
                             <span className="text-xl">🧭</span>
                        </div>
                        <div className="absolute inset-0 bg-[#5DBAAA]/20 blur-md rounded-full animate-pulse"></div>
                    </div>

                    <span className="self-center whitespace-nowrap text-2xl font-black italic tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-r from-[#E87A90] via-[#F5E6D3] to-[#5DBAAA] drop-shadow-[0_2px_10px_rgba(232,122,144,0.3)] animate-shimmer-vintage">
                        Treasurehunt
                    </span>
                </div>
            </Navbar.Brand>
            
            <div className="flex md:order-2 items-center gap-4">
                {/* THEMED TOGGLE for Mobile */}
                <div className="p-1 border border-[#E87A90]/20 rounded-md bg-black/40">
                    <Navbar.Toggle className="text-[#E87A90] hover:bg-[#E87A90]/10 focus:ring-0" />
                </div>
            </div>
            
            <Navbar.Collapse className="bg-[#1a0e0a]/95 md:bg-transparent rounded-lg mt-4 md:mt-0 p-6 md:p-0 border border-[#E87A90]/10 md:border-0 backdrop-blur-lg md:backdrop-blur-none">
                <Navbar.Link 
                    href="/" 
                    className="nav-artifact relative py-3 md:py-0 text-[#F5E6D3]/70 font-black uppercase tracking-[0.2em] text-[10px] hover:text-[#E87A90] transition-all duration-300"
                >
                    <span className="flex items-center gap-2">
                        <span className="opacity-50 group-hover:opacity-100">🗺️</span>
                        Home
                    </span>
                </Navbar.Link>
                
                <Navbar.Link 
                    href="/leaderboard"
                    className="nav-artifact relative py-3 md:py-0 text-[#F5E6D3]/70 font-black uppercase tracking-[0.2em] text-[10px] hover:text-[#5DBAAA] transition-all duration-300"
                >
                    <span className="flex items-center gap-2">
                        <span className="opacity-50">📜</span>
                        Leaderboard
                    </span>
                </Navbar.Link>
                
                <Navbar.Link 
                    href="/tasks"
                    className="nav-artifact relative py-3 md:py-0 text-[#F5E6D3]/70 font-black uppercase tracking-[0.2em] text-[10px] hover:text-[#E87A90] transition-all duration-300"
                >
                    <span className="flex items-center gap-2">
                        <span className="opacity-50">⚔️</span>
                        Quests
                    </span>
                </Navbar.Link>
            </Navbar.Collapse>

            <style jsx global>{`
                /* Navigation Ink-Stroke Animation - Updated to Pink/Teal Gradient */
                .nav-artifact::after {
                    content: '';
                    position: absolute;
                    bottom: -8px;
                    left: 0;
                    width: 0;
                    height: 2px;
                    background: linear-gradient(90deg, #E87A90, #5DBAAA);
                    box-shadow: 0 0 10px rgba(232, 122, 144, 0.5);
                    transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1);
                }
                
                .nav-artifact:hover::after {
                    width: 100%;
                }

                /* Active state override */
                .nav-artifact.active {
                    color: #E87A90 !important;
                }

                @keyframes shimmer-vintage {
                    0% { background-position: -200% center; filter: brightness(0.9); }
                    50% { filter: brightness(1.2); }
                    100% { background-position: 200% center; filter: brightness(0.9); }
                }

                .animate-shimmer-vintage {
                    background-size: 200% auto;
                    animation: shimmer-vintage 6s linear infinite;
                }

                /* Flowbite internal override for mobile menus */
                .md\\:text-blue-700 {
                    color: #E87A90 !important;
                }
                
                button[data-testid="flowbite-navbar-toggle"] {
                    background: transparent !important;
                }
            `}</style>
        </Navbar>
    );
}