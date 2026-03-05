'use client';

import React, { useState, useEffect } from 'react';
import { DashNavbar } from '@/components/DashNav';
import { BACKEND } from '@/config';
import { useRouter } from 'next/navigation';
import { HiClock, HiBadgeCheck, HiStar, HiClipboardList, HiShieldCheck, HiOutlinePhotograph, HiOutlineDocumentText } from 'react-icons/hi';
import BackgroundMusic from "@/components/BackgroundMusic";


// --- INTERFACES (UNCHANGED) ---
interface Task {
    id: number;
    title: string;
    description: string;
    points: number;
    category: string;
    createdBy: string;
    createdAt: string;
    status: 'active' | 'inactive';
}

interface Submission {
    id: number;
    taskId: number;
    status: 'pending' | 'approved' | 'rejected';
    submittedAt: string;
    reviewComments?: string;
    imageUrl?: string;
    submissionDetails?: string;
}

// --- VISUAL COMPONENTS MATCHING DASHBOARD ---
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

export default function TasksPage() {
    // --- STATE MANAGEMENT (UNCHANGED) ---
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeTasks, setActiveTasks] = useState<Task[]>([]);
    const [inactiveTasks, setInactiveTasks] = useState<Task[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(false);
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [submissionForm, setSubmissionForm] = useState({
        imageUrl: '',
        submissionDetails: ''
    });
    const [submitLoading, setSubmitLoading] = useState(false);
    const [toast, setToast] = useState<{
        show: boolean;
        message: string;
        type: 'success' | 'error' | 'warning' | 'info';
    }>({ show: false, message: '', type: 'info' });
    
    // --- VISUAL STATE ---
    const [floatingCoins, setFloatingCoins] = useState<Array<{ id: number; left: number; delay: number; duration: number }>>([]);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isVisible, setIsVisible] = useState(false);
    const router = useRouter();

    const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
        setToast({ show: true, message, type });
        setTimeout(() => {
            setToast(prev => ({ ...prev, show: false }));
        }, 4000);
    };

    // --- INITIALIZATION ---
    useEffect(() => {
        checkAuthAndFetchData();
        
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
        const handleMouseMove = (event: MouseEvent) => {
            setMousePos({ x: event.clientX, y: event.clientY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // --- LOGIC (UNCHANGED) ---
    const checkAuthAndFetchData = async () => {
        try {
            const authResponse = await fetch(`${BACKEND}/api/verify-login`, {
                method: 'GET',
                credentials: 'include'
            });

            if (!authResponse.ok) {
                if (authResponse.status === 401) {
                    window.location.href = `${BACKEND}/api/login`;
                    return;
                }
                throw new Error('Auth check failed');
            }

            const authData = await authResponse.json();
            if (!authData.login) {
                window.location.href = `${BACKEND}/api/login`;
                return;
            }

            const [tasksRes, submissionsRes] = await Promise.all([
                fetch(`${BACKEND}/api/tasks`, { method: 'GET', credentials: 'include' }),
                fetch(`${BACKEND}/api/my-submissions`, { method: 'GET', credentials: 'include' })
            ]);

            if (tasksRes.ok) {
                const tasksData = await tasksRes.json();
                const allTasks = Array.isArray(tasksData) ? tasksData : [];
                setTasks(allTasks);
                setActiveTasks(allTasks.filter((task: Task) => task.status === 'active'));
                setInactiveTasks(allTasks.filter((task: Task) => task.status === 'inactive'));
            }

            if (submissionsRes.ok) {
                const submissionsData = await submissionsRes.json();
                setSubmissions(Array.isArray(submissionsData) ? submissionsData : []);
            }

            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            setAuthError(true);
            setLoading(false);
        }
    };

    const handleSubmitTask = async () => {
        if (!selectedTask || !submissionForm.imageUrl.trim()) {
            showToast('Please provide an image URL', 'warning');
            return;
        }

        setSubmitLoading(true);
        try {
            const url = isEditMode && selectedSubmission
                ? `${BACKEND}/api/submissions/${selectedSubmission.id}/edit`
                : `${BACKEND}/api/tasks/${selectedTask.id}/submit`;

            const response = await fetch(url, {
                method: isEditMode ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(submissionForm)
            });

            const data = await response.json();
            if (data.success) {
                showToast(isEditMode ? 'Submission updated successfully!' : 'Task submitted successfully!', 'success');
                setShowSubmitModal(false);
                setSubmissionForm({ imageUrl: '', submissionDetails: '' });
                setSelectedTask(null);
                setSelectedSubmission(null);
                setIsEditMode(false);
                checkAuthAndFetchData();
            } else {
                showToast('Error: ' + (data.error || 'Failed to submit task'), 'error');
            }
        } catch (error) {
            console.error('Error submitting task:', error);
            showToast('Failed to submit task', 'error');
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleEditSubmission = (task: Task, submission: Submission) => {
        setSelectedTask(task);
        setSelectedSubmission(submission);
        setSubmissionForm({
            imageUrl: submission.imageUrl || '',
            submissionDetails: submission.submissionDetails || ''
        });
        setIsEditMode(true);
        setShowSubmitModal(true);
    };

    const handleNewSubmission = (task: Task) => {
        setSelectedTask(task);
        setSelectedSubmission(null);
        setSubmissionForm({ imageUrl: '', submissionDetails: '' });
        setIsEditMode(false);
        setShowSubmitModal(true);
    };

    const getSubmissionForTask = (taskId: number) => {
        return submissions.find(sub => sub.taskId === taskId);
    };

    // --- RENDERING HELPERS ---
    const getStatusBadge = (submission: Submission | undefined) => {
        if (!submission) return null;

        switch (submission.status) {
            case 'pending':
                return <span className="px-3 py-1 bg-[#E87A90]/10 border border-[#E87A90]/30 text-[#E87A90] text-xs font-bold uppercase tracking-wider rounded flex items-center gap-2 w-fit">⏳ Pending Review</span>;
            case 'approved':
                return <span className="px-3 py-1 bg-[#5DBAAA]/10 border border-[#5DBAAA]/30 text-[#5DBAAA] text-xs font-bold uppercase tracking-wider rounded flex items-center gap-2 w-fit">✓ Approved</span>;
            case 'rejected':
                return <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-bold uppercase tracking-wider rounded flex items-center gap-2 w-fit">✗ Rejected</span>;
            default:
                return null;
        }
    };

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
                        Consulting the Ancient Scrolls...
                    </p>
                </div>
            </div>
        );
    }

    if (authError) {
        return (
            <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden">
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
                                    className="px-8 py-4 bg-gradient-to-r from-[#5d4037] to-[#4a2c1f] border-2 border-[#E87A90]/50 text-[#F5E6D3] font-bold text-sm tracking-[0.25em] uppercase hover:scale-105 transition-all shadow-xl"
                                >
                                    AUTHENTICATE NOW
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]">
            <BackgroundMusic/>
            {/* THEME BACKGROUND (SYNCED WITH DASHBOARD) */}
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
            
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                    <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                </div>

                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E87A90]/8 rounded-full blur-3xl animate-float-slow"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#5DBAAA]/8 rounded-full blur-3xl animate-float-slow-reverse"></div>
                </div>

                <div className="absolute inset-0 bg-noise opacity-[0.08] animate-grain"></div>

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
            </div>

            <DashNavbar />

            <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-[10]">
                <div
                    className={`transition-all duration-1000 ease-out relative ${
                        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                    }`}
                >
                    {/* HERO HEADER SECTION (SYNCED WITH COMMAND CENTER) */}
                    <div className="mb-16 max-w-4xl mx-auto w-full text-center pt-8">
                        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black mb-6 leading-tight px-4 animate-slideDown">
                            The{" "}
                            <span className="block mt-2 relative inline-block pb-2 leading-[1.3] overflow-visible animate-reveal-text">
  Quest Board
                            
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
                            "Embark on legendary trials, solve the riddles of the digital realm, and claim your share of the guild's treasures."
                        </p>

                    </div>

                    {/* ACTIVE TASKS GRID */}
                    <div className="mb-20">
                        <div className="flex items-center gap-4 mb-10 animate-fadeInUp delay-300">
                            <h2 className="text-2xl font-black italic text-[#E87A90] tracking-widest uppercase flex items-center gap-3">
                                <span className="p-2 bg-[#E87A90]/10 rounded-lg">⚔️</span>
                                Active Quests
                            </h2>
                            <div className="h-px flex-1 bg-gradient-to-r from-[#E87A90]/30 to-transparent"></div>
                        </div>

                        {activeTasks.length === 0 ? (
                            <div className="relative bg-[#F5E6D3] text-[#3e2723] p-12 text-center shadow-2xl border-l-[12px] border-[#E87A90] animate-float-card">
                                <div className="absolute inset-0 bg-parchment opacity-40"></div>
                                <div className="relative z-10">
                                    <span className="text-6xl mb-6 block">📜</span>
                                    <h3 className="text-2xl font-black mb-2 uppercase tracking-tighter">The Board is Empty</h3>
                                    <p className="italic opacity-70">Return later when the guild has posted new challenges.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {activeTasks.map((task, idx) => {
                                    const submission = getSubmissionForTask(task.id);
                                    return (
                                        <div 
                                            key={task.id}
                                            className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-[15px_15px_50px_rgba(0,0,0,0.5)] border-l-[10px] border-[#E87A90] transform transition-all duration-500 group hover:scale-[1.03] hover:-rotate-1 animate-fadeInUp"
                                            style={{ animationDelay: `${idx * 0.1}s` }}
                                        >
                                            
                                            <div className="absolute inset-0 bg-parchment opacity-40"></div>
                                            
                                            {/* Dust particles texture */}
                                            <div className="absolute inset-0 overflow-hidden opacity-30 pointer-events-none">
                                                {[...Array(12)].map((_, i) => (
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

                                            <div className="relative z-10 flex flex-col h-full">
                                                <div className="flex justify-between items-start mb-4">
                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E87A90] bg-[#E87A90]/10 px-2 py-1">
                                                        {task.category}
                                                    </span>
                                                    <div className="text-right">
                                                        <span className="text-2xl font-black text-[#b8860b] block">⚜️ {task.points}</span>
                                                        <span className="text-[10px] font-bold uppercase opacity-50">Treasure</span>
                                                    </div>
                                                </div>

                                                <h3 className="text-xl font-black mb-4 italic leading-tight group-hover:text-[#E87A90] transition-colors">
                                                    {task.title}
                                                </h3>

                                                <p className="text-sm leading-relaxed mb-6 opacity-80 line-clamp-3">
                                                    {task.description}
                                                </p>

                                                <div className="mt-auto pt-4 border-t border-[#3e2723]/10 space-y-4">
                                                    <div className="min-h-[40px]">
                                                        {getStatusBadge(submission)}
                                                        {submission?.reviewComments && (
                                                            <div className="mt-3 p-3 bg-white/50 border-l-4 border-[#8d6e63] text-[11px] leading-relaxed">
                                                                <strong className="uppercase">Master's Feedback:</strong>
                                                                <p className="italic">{submission.reviewComments}</p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {!submission ? (
                                                        <button 
                                                            onClick={() => handleNewSubmission(task)}
                                                            className="w-full py-3 bg-[#3e2723] text-[#F5E6D3] font-bold text-xs tracking-widest uppercase hover:bg-[#E87A90] transition-all shadow-lg active:scale-95"
                                                        >
                                                            Embark on Quest
                                                        </button>
                                                    ) : submission.status === 'rejected' ? (
                                                        <div className="flex gap-2">
                                                            <button 
                                                                onClick={() => handleNewSubmission(task)}
                                                                className="flex-1 py-3 bg-[#E87A90] text-white font-bold text-xs tracking-widest uppercase hover:brightness-110 transition-all shadow-lg"
                                                            >
                                                                Try Again
                                                            </button>
                                                            <button 
                                                                onClick={() => handleEditSubmission(task, submission)}
                                                                className="px-4 py-3 border-2 border-[#3e2723] text-[#3e2723] font-bold text-xs hover:bg-[#3e2723] hover:text-white transition-all"
                                                            >
                                                                📝
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button 
                                                            disabled={submission.status === 'approved'}
                                                            onClick={() => submission.status === 'pending' && handleEditSubmission(task, submission)}
                                                            className={`w-full py-3 font-bold text-xs tracking-widest uppercase transition-all ${
                                                                submission.status === 'approved' 
                                                                    ? 'bg-[#5DBAAA]/20 text-[#5DBAAA] border-2 border-[#5DBAAA]/40 cursor-not-allowed'
                                                                    : 'bg-white text-[#3e2723] border-2 border-[#3e2723] hover:bg-[#3e2723] hover:text-white'
                                                            }`}
                                                        >
                                                            {submission.status === 'approved' ? '✓ Quest Complete' : 'Edit Submission'}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* ARCHIVED TASKS (DARK THEME CARDS) */}
                    {inactiveTasks.length > 0 && (
                        <div className="mb-20 opacity-80">
                            <div className="flex items-center gap-4 mb-10">
                                <h2 className="text-2xl font-black italic text-[#5DBAAA] tracking-widest uppercase flex items-center gap-3">
                                    <span className="p-2 bg-[#5DBAAA]/10 rounded-lg">📅</span>
                                    Archived Quests
                                </h2>
                                <div className="h-px flex-1 bg-gradient-to-r from-[#5DBAAA]/30 to-transparent"></div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {inactiveTasks.map((task) => (
                                    <div 
                                        key={task.id}
                                        className="group relative bg-gradient-to-br from-[#1a2520]/70 to-[#0a1510]/70 backdrop-blur-lg p-6 border-2 border-[#5DBAAA]/15 rounded-lg shadow-xl grayscale-[0.4] hover:grayscale-0 transition-all duration-500"
                                    >
                                        <div className="flex justify-between mb-3">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-[#5DBAAA]">{task.category}</span>
                                            <span className="text-sm font-bold opacity-50">CLOSED</span>
                                        </div>
                                        <h3 className="text-lg font-black italic mb-2 text-[#F5E6D3]">{task.title}</h3>
                                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
                                            <span className="text-[#b8860b] font-bold">⚜️ {task.points}</span>
                                            <span className="text-[10px] opacity-40">ENDED: {new Date(task.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* VINTAGE MODAL (SYNCED WITH DASHBOARD THEME) */}
            {showSubmitModal && selectedTask && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1a0e0a]/90 backdrop-blur-md animate-fadeIn">
                    <div className="bg-[#F5E6D3] text-[#3e2723] max-w-2xl w-full shadow-[0_30px_100px_rgba(0,0,0,0.8)] border-l-[16px] border-[#E87A90] relative animate-scaleIn">
                        <div className="absolute inset-0 bg-parchment opacity-40 pointer-events-none"></div>
                        
                        <div className="p-8 relative z-10">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-3xl font-black italic uppercase tracking-tighter text-[#E87A90]">
                                        {isEditMode ? 'Update Evidence' : 'Submit Evidence'}
                                    </h2>
                                    <p className="text-xs font-bold uppercase tracking-widest opacity-50 mt-1">
                                        Quest: {selectedTask.title}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-4xl font-black text-[#b8860b] drop-shadow-sm">⚜️ {selectedTask.points}</span>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="group">
                                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#E87A90] mb-3">
                                        <HiOutlinePhotograph className="text-lg" /> Evidence Image URL (Required)
                                    </label>
                                    <input
                                        type="text"
                                        value={submissionForm.imageUrl}
                                        onChange={(e) => setSubmissionForm({ ...submissionForm, imageUrl: e.target.value })}
                                        placeholder="https://imgur.com/your-screenshot.png"
                                        className="w-full bg-white/60 border-2 border-[#3e2723]/10 p-4 focus:border-[#E87A90] outline-none transition-all font-serif italic"
                                    />
                                </div>

                                <div className="group">
                                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#3e2723] mb-3">
                                        <HiOutlineDocumentText className="text-lg" /> Expedition Logs (Optional)
                                    </label>
                                    <textarea
                                        value={submissionForm.submissionDetails}
                                        onChange={(e) => setSubmissionForm({ ...submissionForm, submissionDetails: e.target.value })}
                                        placeholder="Describe how you conquered this challenge..."
                                        rows={4}
                                        className="w-full bg-white/60 border-2 border-[#3e2723]/10 p-4 focus:border-[#3e2723] outline-none transition-all font-serif resize-none"
                                    />
                                </div>
                            </div>

                            <div className="mt-10 flex gap-4">
                                <button 
                                    onClick={handleSubmitTask}
                                    disabled={submitLoading || !submissionForm.imageUrl.trim()}
                                    className="flex-1 py-4 bg-[#3e2723] text-[#F5E6D3] font-black tracking-[0.2em] uppercase hover:bg-[#E87A90] transition-all disabled:opacity-50 disabled:grayscale"
                                >
                                    {submitLoading ? 'Transmitting...' : isEditMode ? 'Update Logs' : 'Seal Submission'}
                                </button>
                                <button 
                                    onClick={() => setShowSubmitModal(false)}
                                    className="px-8 py-4 border-2 border-[#3e2723] text-[#3e2723] font-black tracking-widest uppercase hover:bg-white transition-all"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TOASTS (MATCHING SIGNIN/DASHBOARD STYLE) */}
            {toast.show && (
                <div className="fixed top-24 right-8 z-[110] animate-slide-in-right">
                    <div className={`min-w-[320px] shadow-2xl border-l-[8px] backdrop-blur-md p-5 bg-[#1a0e0a]/90 ${
                        toast.type === 'success' ? 'border-[#5DBAAA]' : 'border-[#E87A90]'
                    }`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black ${
                                toast.type === 'success' ? 'bg-[#5DBAAA] text-white' : 'bg-[#E87A90] text-white'
                            }`}>
                                {toast.type === 'success' ? '✓' : '!'}
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] uppercase font-bold opacity-50 tracking-widest">Notification</p>
                                <p className="text-sm font-bold text-[#F5E6D3]">{toast.message}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* STYLES (MATCHING DASHBOARD) */}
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
                    30% { transform: translate(0.5%,1%); }
                    50% { transform: translate(-0.5%,0.5%); }
                }

                @keyframes shimmer-vintage {
                    0% { background-position: -200% center; filter: brightness(0.9); }
                    50% { filter: brightness(1.2); }
                    100% { background-position: 200% center; filter: brightness(0.9); }
                }

                @keyframes dustFloat {
                    0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.3; }
                    33% { transform: translate(10px, -15px) scale(1.2); opacity: 0.6; }
                    66% { transform: translate(-8px, -8px) scale(0.9); opacity: 0.4; }
                }

                @keyframes reveal-text {
                    from { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
                    to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
                }

                @keyframes draw-line {
                    from { stroke-dasharray: 0 500; opacity: 0; }
                    to { stroke-dasharray: 500 0; opacity: 1; }
                }

                @keyframes slide-in-right {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }

                .animate-float-slow { animation: float-slow 15s ease-in-out infinite; }
                .animate-float-slow-reverse { animation: float-slow-reverse 15s ease-in-out infinite; }
                .animate-grain { animation: grain 1.2s steps(4) infinite; }
                .animate-shimmer-vintage {
                    background-size: 200% auto;
                    animation: shimmer-vintage 5s linear infinite;
                }
                .animate-reveal-text { animation: reveal-text 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; }
                .animate-draw-line { animation: draw-line 2s ease-out 1.2s forwards; }
                .animate-slideDown { animation: slideDown 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-spin-slow { animation: spin 8s linear infinite; }
                .animate-slide-in-right { animation: slide-in-right 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-50px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(40px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @keyframes scaleIn {
                    from { transform: scale(0.9) translateY(20px); opacity: 0; }
                    to { transform: scale(1) translateY(0); opacity: 1; }
                }
                .animate-scaleIn { animation: scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
            `}</style>
        </div>
    );
}