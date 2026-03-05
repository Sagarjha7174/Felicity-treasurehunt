"use client";

import { useState, useEffect } from "react";
import { Button, DarkThemeToggle } from "flowbite-react";
import { CustomNavbar } from "@/components/Navbar";
import { BACKEND } from "@/config";
import BackgroundMusic from "@/components/BackgroundMusic";
import '@fortawesome/fontawesome-free/css/all.min.css';



export default function Home() {
    const [mapOpened, setMapOpened] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [dustParticles, setDustParticles] = useState([]); 
    const [keyPos, setKeyPos] = useState({ x: 0, y: 0 });
    const [isDraggingKey, setIsDraggingKey] = useState(false);
    const [keyPlaced, setKeyPlaced] = useState(false);
    const [keyVisible, setKeyVisible] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    useEffect(() => {
        document.documentElement.classList.add('dark');
        window.scrollTo(0, 0);

        // Generate dust particles
        const particles = Array.from({ length: 40 }, (_, i) => ({
            id: i,
            left: 45 + Math.random() * 10,
            top: 45 + Math.random() * 10,
            delay: Math.random() * 1.5,
            duration: 2 + Math.random() * 3,
            angle: Math.random() * 360,
            distance: 100 + Math.random() * 400,
        }));
        setDustParticles(particles);

        const openTimer = setTimeout(() => {
            setMapOpened(true);
        }, 500);

        // Show key after map opens
        const keyTimer = setTimeout(() => {
            setKeyVisible(true);
            // Place key randomly on map
            const randomX = Math.random() * (window.innerWidth - 40);
            const randomY = Math.random() * (window.innerHeight - 40);
            setKeyPos({ x: randomX, y: randomY });
        }, 1500);

        const contentTimer = setTimeout(() => {
            if (!keyPlaced) {
                setIsVisible(true);
            }
        }, 3200);

        return () => {
            clearTimeout(openTimer);
            clearTimeout(keyTimer);
            clearTimeout(contentTimer);
        };
    }, [keyPlaced]);

    const handleMouseMove = (event) => {
        setMousePos({ x: event.clientX, y: event.clientY });
    };

    function handleSignIn() {
        
        window.location.href = BACKEND + "/api/login";
    }

    return (
        <div
            onMouseMove={handleMouseMove}
            className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden flex items-center justify-center selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]"
        >
            <BackgroundMusic />
            {/* LOGO with Retro Glow */}
                        <div className="mb-8 absolute top-[5rem]
 group animate-float z-[111] scale-125">


                            <div className="absolute inset-0 bg-[#E87A90]/25 blur-3xl rounded-full scale-150 group-hover:bg-[#E87A90]/40 transition-all duration-700 animate-pulse-glow"></div>
                            <div className="absolute inset-0 bg-[#5DBAAA]/15 blur-2xl rounded-full scale-125 animate-spin-very-slow"></div>
                            <div className="absolute inset-0 bg-[#F5E6D3]/8 blur-xl rounded-full animate-spin-reverse-slow"></div>
                            <img
  src="/favicon.svg"
  alt="Felicity Logo"
  className="
    h-[9rem] sm:h-[10.5rem] lg:h-[13rem]
    w-auto mx-auto relative z-10
    -translate-y-7
    drop-shadow-[0_0_40px_rgba(232,122,144,0.58)]
    transition-transform duration-500
    hover:scale-110 hover:rotate-12
    animate-gentle-bounce
  "
/>

                        </div>
            {/* reveal spotlight 
            <div
    className="fixed pointer-events-none z-[99] transition-all duration-200
               w-[150vw] h-[150vh] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    style={{
        background: `radial-gradient(
            circle 180px at 
            calc(50% + ${mousePos.x - (typeof window !== 'undefined' ? window.innerWidth / 2 : 0)}px) 
            calc(50% + ${mousePos.y - (typeof window !== 'undefined' ? window.innerHeight / 2 : 0)}px), 
            transparent 40%, 
            rgba(0, 0, 0, 0.965) 100%
        )`,
    }}
></div> */}
            {/* FOLDED MAP OPENING ANIMATION */}
            <div
                className={`z-[150] fixed inset-0 flex items-center justify-center transition-opacity duration-1000 ${
                    mapOpened ? 'pointer-events-none' : 'pointer-events-auto'
                } ${isVisible ? 'opacity-0' : 'opacity-100'}`}
            >
                <div className="absolute inset-0 bg-black/95"></div>
                
                <div className="z-[150] relative w-screen h-screen perspective-2000">
                    {/* Center Light Beam - Pink/Teal */}
                    <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-1000 ${mapOpened ? 'opacity-100' : 'opacity-0'}`}>
                        <div className="absolute w-96 h-96 bg-[#E87A90]/20 rounded-full blur-3xl animate-light-beam-pulse"></div>
                        <div className="absolute w-64 h-64 bg-[#5DBAAA]/15 rounded-full blur-2xl animate-center-light"></div>
                    </div>

                    {/* TOP LEFT FOLD - MAP QUARTER */}
<div className={`absolute top-0 left-0 origin-bottom-right transition-all duration-1500 ease-out ${
    mapOpened ? 'rotate-0 translate-x-0 translate-y-0 shadow-[0_20px_50px_rgba(0,0,0,0.5)]' : '-rotate-180 -translate-x-full -translate-y-full scale-0 shadow-none'
}`} style={{ width: '50vw', height: '50vh', transformStyle: 'preserve-3d', transitionDelay: '0ms' }}>
    <div className="absolute w-full h-full overflow-hidden">
        <img src="/iiit-map-top-left.png" alt="Map Top Left" className="w-full h-full object-fill" />
    </div>
</div>

{/* TOP RIGHT FOLD - MAP QUARTER */}
<div className={`absolute top-0 right-0 origin-bottom-left transition-all duration-1500 ease-out ${
    mapOpened ? 'rotate-0 translate-x-0 translate-y-0 shadow-[0_20px_50px_rgba(0,0,0,0.5)]' : 'rotate-180 translate-x-full -translate-y-full scale-0 shadow-none'
}`} style={{ width: '50vw', height: '50vh', transformStyle: 'preserve-3d', transitionDelay: '200ms' }}>
    <div className="absolute w-full h-full overflow-hidden">
        <img src="/iiit-map-top-right.png" alt="Map Top Right" className="w-full h-full object-fill" />
    </div>
</div>

{/* BOTTOM LEFT FOLD - MAP QUARTER */}
<div className={`absolute bottom-0 left-0 origin-top-right transition-all duration-1500 ease-out ${
    mapOpened ? 'rotate-0 translate-x-0 translate-y-0 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]' : '-rotate-180 -translate-x-full translate-y-full scale-0 shadow-none'
}`} style={{ width: '50vw', height: '50vh', transformStyle: 'preserve-3d', transitionDelay: '400ms' }}>
    <div className="absolute w-full h-full overflow-hidden">
        <img src="/iiit-map-bottom-left.png" alt="Map Bottom Left" className="w-full h-full object-fill" />
    </div>
</div>

{/* BOTTOM RIGHT FOLD - MAP QUARTER */}
<div className={`absolute bottom-0 right-0 origin-top-left transition-all duration-1500 ease-out ${
    mapOpened ? 'rotate-0 translate-x-0 translate-y-0 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]' : 'rotate-180 translate-x-full translate-y-full scale-0 shadow-none'
}`} style={{ width: '50vw', height: '50vh', transformStyle: 'preserve-3d', transitionDelay: '600ms' }}>
    <div className="absolute w-full h-full overflow-hidden">
        <img src="/iiit-map-bottom-right.png" alt="Map Bottom Right" className="w-full h-full object-fill" />
    </div>
</div>
                    
                </div>
            </div>

            {/* RETRO TREASURE HUNT BACKGROUND */}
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

                {/* Vintage Dust Particles - Slower, More Organic */}
                {isVisible && Array.from({ length: 25 }).map((_, i) => (
                    <div
                        key={`dust-${i}`}
                        className="absolute rounded-full animate-floatDust"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            width: `${2 + Math.random() * 3}px`,
                            height: `${2 + Math.random() * 3}px`,
                            backgroundColor: i % 3 === 0 ? 'rgba(232, 122, 144, 0.3)' : i % 3 === 1 ? 'rgba(93, 186, 170, 0.25)' : 'rgba(245, 230, 211, 0.2)',
                            animationDelay: `${Math.random() * 10}s`,
                            animationDuration: `${15 + Math.random() * 10}s`,
                        }}
                    ></div>
                ))}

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

            {/* MAIN CONTENT */}
            <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-0">
                <div
                    className={`transition-all duration-1000 ease-out relative
                        ${isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-100 translate-y-[50px]'}`}
                >
                    

                    <div className="flex flex-col items-center justify-center text-center pt-20 sm:pt-24">
                        <div className="mb-8 relative group animate-float z-[111] scale-125 h-[10.5rem] w-[10.5rem]"></div>
                        

                        {/* HERO SECTION - Vintage Typography */}
                        <div className="mb-10 max-w-4xl mx-auto w-full">
                            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black mb-6 leading-tight px-4 animate-slideDown">
                                Welcome to{" "}
                                <span className="block mt-2 relative inline-block pb-2 leading-[1.3] overflow-visible animate-reveal-text">
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E87A90] via-[#F5E6D3] to-[#5DBAAA] drop-shadow-2xl italic animate-shimmer-vintage">
                                        Felicity Treasurehunt
                                    </span>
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
                                "The scrolls foretell of a hunter who shall decode the digital runes and claim the Felicity hoard. Are you the one?"
                            </p>

                            {/* SCROLL INFO - Vintage Styled */}
                            <div className="flex justify-center mb-10 px-4 animate-fadeInUp delay-300">
                                <div className="relative group">
                                    <div className="absolute -inset-1 bg-gradient-to-r from-[#E87A90]/50 to-[#5DBAAA]/50 rounded-sm opacity-40 blur group-hover:opacity-60 transition duration-500"></div>
                                    <div className="relative bg-[#F5E6D3] text-[#3e2723] border-l-8 border-[#5DBAAA] rounded-sm p-4 w-full max-w-md shadow-2xl transform hover:scale-105 transition-all duration-500">
                                        <p className="text-xs sm:text-sm font-bold flex items-center justify-center gap-3 uppercase tracking-tight">
                                            <span className="text-xl animate-wiggle">📜</span>
                                            <span>IIITH Decree: Access via CAS only</span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* VINTAGE BUTTON */}
                            <div className="flex justify-center px-4 mb-16 animate-fadeInUp delay-400">
                                <button
                                    onClick={handleSignIn}
                                    className="group relative px-12 py-6 bg-gradient-to-r from-[#5d4037] to-[#4a2c1f] border-2 border-[#E87A90]/50 text-[#F5E6D3] font-bold text-lg tracking-[0.25em] uppercase overflow-hidden shadow-[0_10px_40px_rgba(232,122,144,0.3),0_0_60px_rgba(93,186,170,0.15)] hover:shadow-[0_15px_60px_rgba(232,122,144,0.5),0_0_80px_rgba(93,186,170,0.25)] transition-all duration-500 active:scale-95 hover:scale-105 animate-float-button"
                                >
                                    <div className="absolute inset-0 bg-shimmer-vintage opacity-30"></div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#E87A90]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                    
                                    <span className="relative z-10 flex items-center gap-4">
                                        <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12.65 10C11.7 7.31 8.9 5.5 5.77 6.12c-2.29.46-4.15 2.29-4.63 4.58C.32 14.57 3.26 18 7 18c2.61 0 4.83-1.67 5.65-4H17v2c0 1.1.9 2 2 2s2-.9 2-2v-2c1.1 0 2-.9 2-2s-.9-2-2-2h-8.35zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
                                        </svg>
                                        Unlock the Quest
                                        <svg className="w-5 h-5 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                        </svg>
                                    </span>
                                    
                                    <div className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-[#E87A90] via-[#5DBAAA] to-[#E87A90] group-hover:w-full transition-all duration-700"></div>
                                    <div className="absolute top-0 right-0 w-0 h-1 bg-gradient-to-l from-[#5DBAAA] via-[#E87A90] to-[#5DBAAA] group-hover:w-full transition-all duration-700 delay-100"></div>
                                </button>
                            </div>
                        </div>

                        {/* VINTAGE FEATURES */}
                        <div className="w-full max-w-5xl mx-auto px-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="group relative bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg p-8 border-2 border-[#E87A90]/15 rounded-lg shadow-2xl overflow-hidden transition-all duration-700 transform hover:-translate-y-4 hover:rotate-1 hover:shadow-[0_20px_60px_rgba(232,122,144,0.25)] animate-fadeInUp delay-500">
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#E87A90]/0 to-[#E87A90]/0 group-hover:from-[#E87A90]/8 group-hover:to-transparent transition-all duration-700"></div>
                                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#E87A90]/10 rounded-full blur-2xl group-hover:bg-[#E87A90]/15 transition-all duration-700"></div>
                                    
                                    <div className="relative z-10">
                                        <div className="text-[#E87A90] text-5xl mb-4 opacity-70 group-hover:opacity-100 transition-all duration-500 transform group-hover:scale-125 group-hover:-rotate-12">
                                            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                                            </svg>
                                        </div>
                                        <h3 className="text-2xl font-black text-[#E87A90] mb-3 italic tracking-widest uppercase drop-shadow-lg">
                                            The Trials
                                        </h3>
                                        <p className="text-[#F5E6D3]/85 leading-relaxed">
                                            Decipher complex riddles and navigate the digital labyrinth to amass your fortune.
                                        </p>
                                    </div>
                                </div>

                                <div className="group relative bg-gradient-to-bl from-[#1a2520]/70 to-[#0a1510]/70 backdrop-blur-lg p-8 border-2 border-[#5DBAAA]/15 rounded-lg shadow-2xl overflow-hidden transition-all duration-700 transform hover:-translate-y-4 hover:-rotate-1 hover:shadow-[0_20px_60px_rgba(93,186,170,0.25)] animate-fadeInUp delay-600">
                                    <div className="absolute inset-0 bg-gradient-to-bl from-[#5DBAAA]/0 to-[#5DBAAA]/0 group-hover:from-[#5DBAAA]/8 group-hover:to-transparent transition-all duration-700"></div>
                                    <div className="absolute -top-10 -left-10 w-32 h-32 bg-[#5DBAAA]/10 rounded-full blur-2xl group-hover:bg-[#5DBAAA]/15 transition-all duration-700"></div>
                                    
                                    <div className="relative z-10">
                                        <div className="text-[#5DBAAA] text-5xl mb-4 opacity-70 group-hover:opacity-100 transition-all duration-500 transform group-hover:scale-125 group-hover:rotate-12">
                                            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
                                            </svg>
                                        </div>
                                        <h3 className="text-2xl font-black text-[#5DBAAA] mb-3 italic tracking-widest uppercase drop-shadow-lg">
                                            The Ledger
                                        </h3>
                                        <p className="text-[#F5E6D3]/85 leading-relaxed">
                                            Etch your name into the eternal scrolls and surpass the legends of the realm.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Decorative Vintage Elements */}
                        <div className="mt-20 flex justify-center gap-8 opacity-30">
                            <div className="w-2 h-2 bg-[#E87A90] rounded-full animate-ping-slow"></div>
                            <div className="w-2 h-2 bg-[#5DBAAA] rounded-full animate-ping-slow delay-300"></div>
                            <div className="w-2 h-2 bg-[#F5E6D3] rounded-full animate-ping-slow delay-600"></div>
                        </div>
                    </div>
                </div>
            </main>

            <style jsx>{`
                html, body {
                    overflow-anchor: none;
                }

                .bg-parchment {
                    background-image: url("https://www.transparenttextures.com/patterns/old-map.png");
                }
                .bg-noise {
                    background-image: url("https://www.transparenttextures.com/patterns/stardust.png");
                }
                .perspective-2000 {
                    perspective: 2000px;
                }

                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(5deg); }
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

                @keyframes floatDust {
                    0%, 100% {
                        transform: translate(0, 0) rotate(0deg);
                        opacity: 0.2;
                    }
                    25% {
                        transform: translate(20px, -40px) rotate(45deg);
                        opacity: 0.4;
                    }
                    50% {
                        transform: translate(-15px, -70px) rotate(90deg);
                        opacity: 0.3;
                    }
                    75% {
                        transform: translate(-30px, -50px) rotate(135deg);
                        opacity: 0.5;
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

                @keyframes pulse-glow {
                    0%, 100% {
                        opacity: 0.2;
                        transform: scale(1);
                    }
                    50% {
                        opacity: 0.4;
                        transform: scale(1.15);
                    }
                }

                @keyframes pulse-glow-delayed {
                    0%, 100% {
                        opacity: 0.15;
                        transform: scale(1);
                    }
                    50% {
                        opacity: 0.35;
                        transform: scale(1.2);
                    }
                }

                @keyframes spin-very-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @keyframes spin-reverse-slow {
                    from { transform: rotate(360deg); }
                    to { transform: rotate(0deg); }
                }

                @keyframes gentle-bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }

                @keyframes wiggle {
                    0%, 100% { transform: rotate(0deg); }
                    25% { transform: rotate(-8deg); }
                    75% { transform: rotate(8deg); }
                }

                @keyframes float-button {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-6px); }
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

                .animate-float { animation: float 6s ease-in-out infinite; }
                .animate-float-slow { animation: float-slow 15s ease-in-out infinite; }
                .animate-float-slow-reverse { animation: float-slow-reverse 15s ease-in-out infinite; }
                .animate-float-medium { animation: float-medium 12s ease-in-out infinite; }
                .animate-floatDust { animation: floatDust ease-in-out infinite; }
                .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-slideDown { animation: slideDown 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-reveal-text { animation: reveal-text 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; }
                .animate-draw-line { animation: draw-line 2s ease-out 1.2s forwards; }
                .animate-grain { animation: grain 1.2s steps(4) infinite; }
                .animate-shimmer-vintage {
                    background-size: 200% auto;
                    animation: shimmer-vintage 5s linear infinite;
                }
                .animate-pulse-glow { animation: pulse-glow 5s ease-in-out infinite; }
                .animate-pulse-glow-delayed { animation: pulse-glow-delayed 6s ease-in-out infinite 1s; }
                .animate-spin-very-slow { animation: spin-very-slow 30s linear infinite; }
                .animate-spin-reverse-slow { animation: spin-reverse-slow 25s linear infinite; }
                .animate-gentle-bounce { animation: gentle-bounce 4s ease-in-out infinite; }
                .animate-wiggle { animation: wiggle 2.5s ease-in-out infinite; }
                .animate-float-button { animation: float-button 3.5s ease-in-out infinite; }
                .animate-ping-slow { animation: ping-slow 4s cubic-bezier(0, 0, 0.2, 1) infinite; }

                .delay-200 { animation-delay: 0.2s; }
                .delay-300 { animation-delay: 0.3s; }
                .delay-400 { animation-delay: 0.4s; }
                .delay-500 { animation-delay: 0.5s; }
                .delay-600 { animation-delay: 0.6s; }

                .bg-shimmer-vintage {
                    background: linear-gradient(90deg, transparent, rgba(232,122,144,0.3), transparent);
                    background-size: 200% 100%;
                    animation: shimmer-move 3s infinite linear;
                }

                @keyframes shimmer-move {
                    from { background-position: -100% 0; }
                    to { background-position: 100% 0; }
                }
                    
            `}</style>
        </div>
    );
}