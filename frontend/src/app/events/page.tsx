'use client';

import React, { useState, useEffect, Suspense } from 'react';

// Constants & Mock Imports for single-file environment
const BACKEND = ""; 

/** * UI COMPONENTS: Matching the Command Center Theme 
 */

const Icons = {
    Compass: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8l-1.172 1.172a4 4 0 115.656 5.656L12 16l-4.486-4.486a4 4 0 115.656-5.656L12 8z" /><circle cx="12" cy="12" r="2" fill="currentColor" /></svg>
    ),
    Scroll: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
    ),
    Lightning: () => (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v5.414L5.707 5.121a1 1 0 10-1.414 1.415L8.586 11H3a1 1 0 100 2h5.586l-4.293 4.293a1 1 0 101.414 1.415L9.414 13H15a1 1 0 100-2H9.414l4.293-4.293a1 1 0 00-1.414-1.415L11 8.414V3z" /></svg>
    )
};

const CustomSpinner = () => (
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

const CustomNavbar = () => (
    <nav className="fixed top-0 w-full z-[100] bg-[#1a0e0a]/80 backdrop-blur-xl border-b border-[#E87A90]/20 shadow-[0_4px_30px_rgba(0,0,0,0.6)] px-4 sm:px-10 py-5 transition-all duration-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center group">
                <div className="mr-3 relative">
                    <div className="w-8 h-8 border border-[#5DBAAA]/40 rounded-full flex items-center justify-center group-hover:rotate-[360deg] transition-all duration-700">
                        <span className="text-sm">🧭</span>
                    </div>
                </div>
                <span className="text-xl font-black italic uppercase text-transparent bg-clip-text bg-gradient-to-r from-[#E87A90] to-[#5DBAAA] animate-shimmer-vintage">
                    Quest Hall
                </span>
            </div>
            <div className="flex gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-[#F5E6D3]/60">
                <a href="/" className="hover:text-[#E87A90] transition-colors">Home</a>
                <a href="/tasks" className="hover:text-[#5DBAAA] transition-colors">Back to Tasks</a>
            </div>
        </div>
    </nav>
);

function EventsContent() {
    interface FormExpressions {
        label: string;
        type: 'Text' | 'Number' | 'Email' | 'Date';
        value?: string;
    };

    interface Event {
        formExpressions: FormExpressions[];
        displayContent: FormExpressions[];
    }

    // Safety: SearchParams can throw in static builds without Suspense
    const [eventName, setEventName] = useState<string | null>(null);
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        // Handling search params manually for compatibility
        const params = new URLSearchParams(window.location.search);
        setEventName(params.get('eventName'));

        const handleMouseMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        if (!eventName) return;

        setLoading(true);
        fetch(`${BACKEND}/api/event-details?eventName=${encodeURIComponent(eventName)}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        })
        .then(async (response) => {
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Unknown error");
            
            // Logic Preservation: Keeping the parsing structure
            try {
                data.displayContent = Object.values(JSON.parse(data.displayContent));
                data.formExpressions = Object.values(JSON.parse(data.formExpressions));
            } catch (e) {
                console.warn("Parsing failed, assuming raw objects", e);
            }
            setEvent(data);
        })
        .catch(error => {
            console.error("Error fetching event details:", error);
            setStatusMessage({ type: 'error', text: "Failed to find this scroll in the archives." });
        })
        .finally(() => setLoading(false));
    }, [eventName]);

    const handleResponse = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget as HTMLFormElement);
        let responseJson: any = {};
        let validationError = null;

        if (!event) return;

        formData.forEach((value, key) => {
            const field = event.displayContent.find((f) => f.label === key);
            const stringValue = String(value);

            if (field) {
                switch (field.type) {
                    case 'Number':
                        responseJson[key] = isNaN(Number(value)) ? null : Number(value);
                        break;
                    case 'Email':
                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stringValue)) {
                            validationError = `${key} must be a valid email address.`;
                        }
                        responseJson[key] = value;
                        break;
                    case 'Date':
                        const date = new Date(stringValue);
                        if (isNaN(date.getTime())) {
                            validationError = `${key} must be a valid date.`;
                        } else {
                            responseJson[key] = date.toISOString();
                        }
                        break;
                    default:
                        responseJson[key] = value;
                }
            }
        });

        if (validationError) {
            setStatusMessage({ type: 'error', text: validationError });
            return;
        }

        fetch(BACKEND + '/api/submitResponseTmp', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventName, responseJson }),
        })
        .then(async (response) => {
            if (response.status === 401) {
                window.location.href = BACKEND + "/api/loginS?redirectTo=" + encodeURIComponent(window.location.href);
            }
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to submit response');
            
            setStatusMessage({ type: 'success', text: "Your response has been etched into the eternal scrolls!" });
            setTimeout(() => { window.location.href = '/userdash'; }, 2000);
        })
        .catch(error => {
            setStatusMessage({ type: 'error', text: error.message });
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#1a0e0a] flex items-center justify-center">
                <CustomSpinner />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]">
            {/* BACKGROUND LAYER */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="fixed inset-0 z-[8]" style={{
                    left: `${mousePos.x}px`, top: `${mousePos.y}px`,
                    background: `radial-gradient(circle at ${mousePos.x}px ${mousePos.y}px, rgba(232, 122, 144, 0.15) 0%, rgba(93, 186, 170, 0.1) 40%, transparent 70%)`,
                }}></div>
                <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                    <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                </div>
                <div className="absolute inset-0 bg-noise opacity-[0.08] animate-grain"></div>
            </div>

            <CustomNavbar />

            <main className="relative z-10 pt-32 pb-20 px-4">
                <div className="max-w-3xl mx-auto space-y-12 animate-fadeInUp">
                    
                    {/* PAGE HEADER */}
                    <div className="text-center mb-16">
                        <h1 className="text-4xl sm:text-6xl font-black mb-6 leading-tight animate-slideDown">
                            The{" "}
                            <span className="block mt-2 relative inline-block pb-2 leading-[1.3] overflow-visible animate-reveal-text">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E87A90] via-[#F5E6D3] to-[#5DBAAA] drop-shadow-2xl italic animate-shimmer-vintage">
                                    {eventName || "Lost Cipher"}
                                </span>
                                <svg className="absolute -bottom-4 left-0 w-full h-4 opacity-70" viewBox="0 0 180 25" fill="none">
                                    <path d="M10 20 Q90 5 170 20" stroke="#E87A90" strokeWidth="3" strokeLinecap="round" className="animate-draw-line" />
                                </svg>
                            </span>
                        </h1>
                    </div>

                    {statusMessage && (
                        <div className={`p-4 rounded border-l-4 mb-8 backdrop-blur-md animate-slideDown ${
                            statusMessage.type === 'success' ? 'bg-green-500/10 border-green-500 text-green-200' : 'bg-[#E87A90]/10 border-[#E87A90] text-[#E87A90]'
                        }`}>
                            <p className="font-bold uppercase tracking-widest text-xs">{statusMessage.text}</p>
                        </div>
                    )}

                    {/* ARCHIVE DETAILS (Form Expressions) */}
                    {event?.formExpressions && event.formExpressions.length > 0 && (
                        <div className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-2xl border-l-[12px] border-[#5DBAAA] transform rotate-1 hover:rotate-0 transition-all duration-500 group animate-float-card">
                            <div className="absolute inset-0 bg-parchment opacity-40"></div>
                            <div className="relative z-10">
                                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-[#5d4037] mb-6 flex items-center gap-2">
                                    <Icons.Scroll /> Archive Details
                                </h2>
                                <div className="space-y-6">
                                    {event.formExpressions.map((param, index) => (
                                        <div key={index} className="border-b border-black/10 pb-4 last:border-0">
                                            <p className="text-[10px] font-bold text-[#8d6e63] uppercase tracking-wider mb-1">{param.label}</p>
                                            <p className="text-xl font-black italic">{param.value || "—"}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* INTERACTIVE FORM */}
                    <div className="group relative bg-gradient-to-br from-[#2a1520]/70 to-[#1a0a15]/70 backdrop-blur-lg border-2 border-[#E87A90]/15 rounded-lg shadow-2xl overflow-hidden p-8 transition-all hover:border-[#E87A90]/40">
                        <div className="mb-10 text-center">
                            <h2 className="text-2xl font-black text-[#E87A90] tracking-widest italic uppercase flex items-center justify-center gap-3">
                                <span className="text-[#5DBAAA]"><Icons.Lightning /></span>
                                Complete the Trial
                            </h2>
                        </div>

                        <form onSubmit={handleResponse} className="space-y-8">
                            {Array.isArray(event?.displayContent) && event.displayContent.map((field, index) => (
                                <div key={index} className="space-y-2 group/field">
                                    <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-[#F5E6D3]/60 group-focus-within/field:text-[#5DBAAA] transition-colors">
                                        {field.label}
                                    </label>
                                    <input
                                        type={field.type.toLowerCase()}
                                        name={field.label}
                                        required
                                        className="w-full bg-[#1a0e0a]/50 border-2 border-[#E87A90]/20 rounded-lg p-4 text-[#F5E6D3] focus:outline-none focus:border-[#5DBAAA] focus:ring-4 focus:ring-[#5DBAAA]/10 transition-all duration-300 placeholder-[#F5E6D3]/20"
                                        placeholder={`Enter ${field.label}...`}
                                    />
                                </div>
                            ))}

                            <button
                                type="submit"
                                className="w-full group/btn relative px-8 py-5 bg-gradient-to-r from-[#E87A90] to-[#E87A90]/80 text-[#1a0e0a] font-black tracking-[0.3em] uppercase overflow-hidden shadow-[0_0_30px_rgba(232,122,144,0.2)] hover:shadow-[0_0_50px_rgba(232,122,144,0.4)] transition-all duration-500 hover:scale-[1.02] active:scale-95"
                            >
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    SUBMIT TRIAL DATA
                                </span>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000"></div>
                            </button>
                        </form>
                    </div>
                </div>
            </main>

            <style jsx global>{`
                .bg-parchment { background-image: url("https://www.transparenttextures.com/patterns/old-map.png"); }
                .bg-noise { background-image: url("https://www.transparenttextures.com/patterns/stardust.png"); }
                
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes slideDown { from { opacity: 0; transform: translateY(-30px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes reveal-text { from { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); } to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); } }
                @keyframes draw-line { from { stroke-dasharray: 0 500; opacity: 0; } to { stroke-dasharray: 500 0; opacity: 1; } }
                @keyframes grain { 0%, 100% { transform: translate(0,0); } 10% { transform: translate(-1%,-0.5%); } 30% { transform: translate(0.5%,1%); } 50% { transform: translate(-0.5%,0.5%); } }
                @keyframes shimmer-vintage { 0% { background-position: -200% center; filter: brightness(0.9); } 50% { filter: brightness(1.2); } 100% { background-position: 200% center; filter: brightness(0.9); } }
                @keyframes float-card { 0%, 100% { transform: translateY(0) rotate(1deg); } 50% { transform: translateY(-10px) rotate(1deg); } }
                
                .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-slideDown { animation: slideDown 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-reveal-text { animation: reveal-text 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; }
                .animate-draw-line { animation: draw-line 2s ease-out 1.2s forwards; }
                .animate-grain { animation: grain 1.2s steps(4) infinite; }
                .animate-shimmer-vintage { background-size: 200% auto; animation: shimmer-vintage 6s linear infinite; }
                .animate-float-card { animation: float-card 6s ease-in-out infinite; }
                .animate-spin-slow { animation: spin 8s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}

export default function App() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center min-h-screen bg-[#1a0e0a]"><CustomSpinner /></div>}>
            <EventsContent />
        </Suspense>
    );
}