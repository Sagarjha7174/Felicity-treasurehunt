"use client";

import { useState, useEffect, useRef, FC } from "react";

interface BackgroundMusicProps {
    musicSrc?: string;
}

const BackgroundMusic: FC<BackgroundMusicProps> = ({
    musicSrc = "/music/background-music.mp3"
}) => {
    const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const [audioPosition, setAudioPosition] = useState<number>(0);

    // Load last position from localStorage on mount
    useEffect(() => {
        const savedPosition = localStorage.getItem('musicPosition');
        if (savedPosition && audioRef.current) {
            audioRef.current.currentTime = parseFloat(savedPosition);
            setAudioPosition(parseFloat(savedPosition));
        }
    }, []);

    // Save position periodically
    useEffect(() => {
        const interval = setInterval(() => {
            if (audioRef.current && !audioRef.current.paused) {
                localStorage.setItem('musicPosition', audioRef.current.currentTime.toString());
            }
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Start music on first user interaction
    useEffect(() => {
        let hasStarted = false;
        
        const startMusic = async () => {
            if (hasStarted || !audioRef.current) return;
            hasStarted = true;
            
            try {
                audioRef.current.volume = 0.65;
                await audioRef.current.play();
                setIsMusicPlaying(true);
                console.log('Music started playing');
                
                // Remove listeners after starting
                window.removeEventListener("click", startMusic);
                window.removeEventListener("keydown", startMusic);
                window.removeEventListener("touchstart", startMusic);
            } catch (err) {
                console.error('Failed to start music:', err);
                setIsMusicPlaying(false);
            }
        };

        window.addEventListener("click", startMusic);
        window.addEventListener("keydown", startMusic);
        window.addEventListener("touchstart", startMusic);

        return () => {
            window.removeEventListener("click", startMusic);
            window.removeEventListener("keydown", startMusic);
            window.removeEventListener("touchstart", startMusic);
        };
    }, []);

    // When user toggles play, resume from last position
    const toggleMusic = () => {
        if (audioRef.current) {
            if (isMusicPlaying) {
                audioRef.current.pause();
                setIsMusicPlaying(false);
            } else {
                audioRef.current.muted = false;
                // Resume from last saved position
                const savedPosition = localStorage.getItem('musicPosition');
                if (savedPosition) {
                    audioRef.current.currentTime = parseFloat(savedPosition);
                }
                audioRef.current.play().then(() => {
                    setIsMusicPlaying(true);
                }).catch(err => {
                    console.error('Play failed:', err);
                });
            }
        }
    };

    return (
        <>
            {/* Background Music */}
            <audio
                ref={audioRef}
                loop
                preload="auto"
            >
                <source src={musicSrc} type="audio/mpeg" />
                <source src={musicSrc.replace('.mp3', '.ogg')} type="audio/ogg" />
                Your browser does not support the audio element.
            </audio>

            {/* Music Toggle Button */}
            <button
                onClick={toggleMusic}
                className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 md:bottom-6 md:right-6 z-[200] group p-3 sm:p-4 md:p-5 rounded-full border-2 transition-all duration-500 transform hover:scale-110 active:scale-95 ${
                    isMusicPlaying 
                        ? 'bg-gradient-to-br from-[#E87A90] to-[#d55a75] border-[#E87A90]/50 shadow-[0_0_30px_rgba(232,122,144,0.4)]' 
                        : 'bg-gradient-to-br from-[#2a1a1a] to-[#1a0e0a] border-[#F5E6D3]/30 shadow-[0_0_20px_rgba(245,230,211,0.2)]'
                }`}
                aria-label="Toggle background music"
            >
                <div className="relative w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 flex items-center justify-center">
                    {isMusicPlaying ? (
                        <>
                            {/* Playing Icon - Animated Bars */}
                            <div className="flex items-center justify-center gap-0.5 sm:gap-1">
                                <div className="w-0.5 sm:w-1 bg-[#F5E6D3] rounded-full animate-music-bar-1" style={{ height: 'clamp(8px, 3vw, 16px)' }}></div>
                                <div className="w-0.5 sm:w-1 bg-[#F5E6D3] rounded-full animate-music-bar-2" style={{ height: 'clamp(12px, 4vw, 20px)' }}></div>
                                <div className="w-0.5 sm:w-1 bg-[#F5E6D3] rounded-full animate-music-bar-3" style={{ height: 'clamp(8px, 2.5vw, 12px)' }}></div>
                                <div className="w-0.5 sm:w-1 bg-[#F5E6D3] rounded-full animate-music-bar-4" style={{ height: 'clamp(10px, 3.5vw, 18px)' }}></div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Muted Icon */}
                            <svg className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-[#F5E6D3]" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                            </svg>
                        </>
                    )}
                </div>
                
                {/* Glow effect when playing */}
                {isMusicPlaying && (
                    <div className="absolute inset-0 bg-[#E87A90]/30 rounded-full blur-xl animate-pulse-glow"></div>
                )}
            </button>

            <style jsx>{`
                @keyframes music-bar-1 {
                    0%, 100% { height: 8px; }
                    50% { height: 16px; }
                }

                @keyframes music-bar-2 {
                    0%, 100% { height: 12px; }
                    50% { height: 20px; }
                }

                @keyframes music-bar-3 {
                    0%, 100% { height: 16px; }
                    50% { height: 8px; }
                }

                @keyframes music-bar-4 {
                    0%, 100% { height: 10px; }
                    50% { height: 18px; }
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

                .animate-music-bar-1 { animation: music-bar-1 0.6s ease-in-out infinite; }
                .animate-music-bar-2 { animation: music-bar-2 0.8s ease-in-out infinite 0.1s; }
                .animate-music-bar-3 { animation: music-bar-3 0.7s ease-in-out infinite 0.2s; }
                .animate-music-bar-4 { animation: music-bar-4 0.9s ease-in-out infinite 0.15s; }
                .animate-pulse-glow { animation: pulse-glow 5s ease-in-out infinite; }
            `}</style>
        </>
    );
};

export default BackgroundMusic;
