'use client';

import React, { useState, useEffect } from 'react';
import { Spinner } from 'flowbite-react';
import { DashNavbar } from '@/components/DashNav';
import { BACKEND } from '@/config';
import { useRouter } from 'next/navigation';
import { 
    HiPlus, 
    HiEye, 
    HiCheck, 
    HiX, 
    HiClipboardList, 
    HiUserGroup, 
    HiChartBar, 
    HiCog,
    HiShieldCheck,
    HiStar,
    HiClock,
    HiBadgeCheck,
    HiPencilAlt,
    HiTrash,
    HiPause
} from 'react-icons/hi';

interface Task {
    id: number;
    title: string;
    description: string;
    points: number;
    category: string;
    status: string;
    createdAt: string;
    createdBy: string;
}

interface Submission {
    id: number;
    taskId: number;
    title: string;
    description: string;
    points: number;
    userEmail: string;
    imageUrl: string;
    submissionDetails: string;
    status: 'pending' | 'approved' | 'rejected';
    submittedAt: string;
    createdBy: string;
}

// Matching Custom Spinner from User Dash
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

export default function AdminDashboard() {
    // --- STATE LOGIC (PRESERVED) ---
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(false);
    const [userInfo, setUserInfo] = useState<any>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
    const [showEditTaskModal, setShowEditTaskModal] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [reviewComments, setReviewComments] = useState('');
    const [createTaskLoading, setCreateTaskLoading] = useState(false);
    const [editTaskLoading, setEditTaskLoading] = useState(false);
    const [reviewLoading, setReviewLoading] = useState(false);
    
    // --- UI EFFECTS (MATCHING USER DASH) ---
    const [floatingCoins, setFloatingCoins] = useState<Array<{ id: number; left: number; delay: number; duration: number }>>([]);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isVisible, setIsVisible] = useState(false);
    const router = useRouter();

    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        points: 0,
        category: 'general'
    });

    const [editTask, setEditTask] = useState({
        title: '',
        description: '',
        points: 0,
        category: 'general'
    });

    useEffect(() => {
        checkAuthAndFetchData();
        
        // Generate coins logic from reference
        const coins = Array.from({ length: 25 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 8,
            duration: 10 + Math.random() * 10
        }));
        setFloatingCoins(coins);

        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    const handleMouseMove = (event: MouseEvent) => {
        setMousePos({ x: event.clientX, y: event.clientY });
    };

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // --- API LOGIC (PRESERVED) ---
    const checkAuthAndFetchData = async () => {
        try {
            const authResponse = await fetch(`${BACKEND}/api/verify-login`, {
                method: 'GET',
                credentials: 'include'
            });

            const authData = await authResponse.json();

            if (!authData.authenticated || !authData.login) {
                window.location.href = `${BACKEND}/api/login`;
                return;
            }

            if (authData.type !== 'club') {
                setAuthError(true);
                setLoading(false);
                return;
            }

            setUserInfo(authData);

            const [tasksRes, submissionsRes] = await Promise.all([
                fetch(`${BACKEND}/api/admin/tasks`, { method: 'GET', credentials: 'include' }),
                fetch(`${BACKEND}/api/admin/submissions?status=pending`, { method: 'GET', credentials: 'include' })
            ]);

            if (tasksRes.ok) {
                const tasksData = await tasksRes.json();
                setTasks(Array.isArray(tasksData) ? tasksData : []);
            }

            if (submissionsRes.ok) {
                const submissionsData = await submissionsRes.json();
                setSubmissions(Array.isArray(submissionsData) ? submissionsData : []);
            }

            setLoading(false);
        } catch (error) {
            console.error('Error in admin data fetch:', error);
            setAuthError(true);
            setLoading(false);
        }
    };

    const handleCreateTask = async () => {
        if (!newTask.title.trim() || !newTask.description.trim() || newTask.points <= 0) return;
        setCreateTaskLoading(true);
        try {
            const response = await fetch(`${BACKEND}/api/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(newTask)
            });
            const data = await response.json();
            if (data.success) {
                setShowCreateTaskModal(false);
                setNewTask({ title: '', description: '', points: 0, category: 'general' });
                checkAuthAndFetchData();
            }
        } catch (error) { console.error(error); } 
        finally { setCreateTaskLoading(false); }
    };

    const handleEditTask = async () => {
        if (!selectedTask || !editTask.title.trim() || !editTask.description.trim() || editTask.points <= 0) return;
        setEditTaskLoading(true);
        try {
            const response = await fetch(`${BACKEND}/api/admin/tasks/${selectedTask.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ ...editTask, status: selectedTask.status })
            });
            const data = await response.json();
            if (data.success) {
                setShowEditTaskModal(false);
                setSelectedTask(null);
                checkAuthAndFetchData();
            }
        } catch (error) { console.error(error); }
        finally { setEditTaskLoading(false); }
    };

    const handleReviewSubmission = async (action: 'approve' | 'reject') => {
        if (!selectedSubmission) return;
        setReviewLoading(true);
        try {
            const response = await fetch(`${BACKEND}/api/admin/submissions/${selectedSubmission.id}/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ comments: reviewComments.trim() })
            });
            const data = await response.json();
            if (data.success) {
                setShowReviewModal(false);
                setSelectedSubmission(null);
                setReviewComments('');
                checkAuthAndFetchData();
            }
        } catch (error) { console.error(error); }
        finally { setReviewLoading(false); }
    };

    const handleSetInactive = async (taskId: number) => {
        try {
            const res = await fetch(`${BACKEND}/api/tasks`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ id: taskId, status: "inactive" }),
            });
            if (res.ok) {
                setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: "inactive" } : t));
            }
        } catch (err) { console.error(err); }
    };

    const handleDeleteTask = async (taskId: number) => {
        try {
            const res = await fetch(`${BACKEND}/api/tasks`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ id: taskId }),
            });
            if (res.ok) {
                setTasks(prev => prev.filter(t => t.id !== taskId));
            }
        } catch (err) { console.error(err); }
    };

    const openEditModal = (task: Task) => {
        setSelectedTask(task);
        setEditTask({ title: task.title, description: task.description, points: task.points, category: task.category });
        setShowEditTaskModal(true);
    };

    // --- RENDER LOGIC ---

    if (loading) {
        return (
            <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden flex items-center justify-center">
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                        <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                    </div>
                </div>
                <div className="relative z-10 text-center">
                    <CustomSpinner />
                    <p className="mt-6 text-[#E87A90] font-serif italic text-2xl animate-pulse tracking-widest uppercase">
                        Consulting the Elder Council...
                    </p>
                </div>
            </div>
        );
    }

    if (authError) {
        return (
            <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden">
                <div className="fixed inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98 opacity-100">
                    <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                </div>
                <DashNavbar />
                <div className="container mx-auto px-4 py-8 relative z-10 flex items-center justify-center min-h-screen">
                    <div className="relative group max-w-2xl w-full">
                        <div className="absolute -inset-1 bg-gradient-to-r from-[#E87A90]/50 to-[#5DBAAA]/50 rounded-sm opacity-40 blur group-hover:opacity-60 transition duration-500"></div>
                        <div className="relative bg-[#F5E6D3] text-[#3e2723] border-l-8 border-[#E87A90] rounded-sm p-8 shadow-2xl">
                            <h3 className="text-2xl font-bold mb-4 text-[#E87A90] flex items-center gap-3 uppercase">
                                <span className="text-3xl">⚠️</span> Elder Access Required
                            </h3>
                            <p className="mb-6 leading-relaxed">Only verified Elders may command the quests of this realm.</p>
                            <button 
                                onClick={() => window.location.href = `${BACKEND}/api/login`}
                                className="group relative px-8 py-4 bg-gradient-to-r from-[#5d4037] to-[#4a2c1f] border-2 border-[#E87A90]/50 text-[#F5E6D3] font-bold text-sm tracking-[0.25em] uppercase transition-all duration-500 hover:scale-105"
                            >
                                <span className="relative z-10">AUTHENTICATE ELDER</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#1a0e0a] text-[#F5E6D3] font-serif relative overflow-hidden selection:bg-[#E87A90]/30 selection:text-[#F5E6D3]">
            
            {/* MATCHING BACKGROUND SYSTEM */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a1a]/90 via-[#1a0e0a]/95 to-[#0f0605]/98">
                    <div className="absolute inset-0 bg-parchment opacity-25 mix-blend-multiply"></div>
                </div>
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E87A90]/8 rounded-full blur-3xl animate-float-slow"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#5DBAAA]/8 rounded-full blur-3xl animate-float-slow-reverse"></div>
                </div>
                <div className="absolute inset-0 bg-noise opacity-[0.08] animate-grain"></div>

                {/* Floating Particles */}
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
                            {coin.id % 4 === 0 ? '📜' : coin.id % 4 === 1 ? '⚖️' : coin.id % 4 === 2 ? '⚔️' : '🏰'}
                        </div>
                    ))}
                </div>
            </div>

            {/* Spotlight Effect */}
            <div
                className="fixed pointer-events-none z-[8] transition-all duration-700 ease-out"
                style={{
                    left: `${mousePos.x}px`,
                    top: `${mousePos.y}px`,
                    width: '400px',
                    height: '400px',
                    transform: 'translate(-50%, -50%)',
                    background: `radial-gradient(circle, rgba(232, 122, 144, 0.15) 0%, rgba(93, 186, 170, 0.1) 25%, transparent 70%)`,
                    filter: 'blur(60px)',
                }}
            ></div>

            <DashNavbar />

            <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
                <div className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                    
                    {/* HERO HEADER */}
                    <div className="mb-16 max-w-4xl mx-auto w-full text-center pt-8">
                        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black mb-6 leading-tight animate-slideDown">
                            The{" "}
                            <span className="block mt-2 relative inline-block pb-2 leading-[1.3] animate-reveal-text">
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E87A90] via-[#F5E6D3] to-[#5DBAAA] drop-shadow-2xl italic animate-shimmer-vintage">
                                    Elder Council
                                </span>
                                <svg className="absolute -bottom-4 left-0 w-full h-4 opacity-70" viewBox="0 0 180 25" fill="none">
                                    <path d="M10 20 Q90 5 170 20" stroke="#E87A90" strokeWidth="3" strokeLinecap="round" className="animate-draw-line" />
                                </svg>
                            </span>
                        </h1>
                        <p className="text-base sm:text-xl text-[#F5E6D3]/85 mb-8 max-w-2xl mx-auto italic tracking-wide animate-fadeInUp delay-200">
                            "Forging destinies and passing judgment upon the explorers of the digital realm."
                        </p>
                    </div>

                    {/* TOP STATS GRID - Reference User Dash Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {[
                            { label: 'Total Quests', val: tasks.length, color: '#5DBAAA', icon: '📜' },
                            { label: 'Your Forges', val: tasks.filter(t => t.createdBy === userInfo?.userEmail).length, color: '#E87A90', icon: '⚔️' },
                            { label: 'Pending Judgment', val: submissions.length, color: '#F5E6D3', icon: '⚖️' },
                            { label: 'Active Tasks', val: tasks.filter(t => t.status === 'active').length, color: '#5DBAAA', icon: '🔥' }
                        ].map((stat, i) => (
                            <div key={i} className="group relative bg-gradient-to-br from-[#1a1510]/80 to-[#0a0500]/80 backdrop-blur-md p-6 border-2 border-[#F5E6D3]/10 rounded-lg shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:border-[#E87A90]/30 text-center">
                                <div className="absolute inset-0 bg-gradient-to-br from-[#E87A90]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div className="relative z-10">
                                    <div className="text-3xl mb-2 group-hover:scale-125 transition-transform duration-300">{stat.icon}</div>
                                    <p className="text-3xl font-black" style={{ color: stat.color }}>{stat.val}</p>
                                    <p className="text-[10px] text-[#F5E6D3]/60 uppercase tracking-[0.2em] mt-2 font-bold">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ACTION: FORGE NEW QUEST */}
                    <div className="flex justify-center mb-20">
                        <button 
                            onClick={() => setShowCreateTaskModal(true)}
                            className="group relative px-12 py-5 bg-[#F5E6D3] text-[#1a0e0a] font-black text-sm tracking-[0.3em] uppercase overflow-hidden transition-all duration-500 hover:scale-105 shadow-[0_10px_40px_rgba(245,230,211,0.2)]"
                        >
                            <span className="relative z-10 flex items-center gap-3">
                                <span className="text-xl">✨</span> Forge New Quest
                            </span>
                            <div className="absolute inset-0 bg-[#E87A90] translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                            <span className="absolute inset-0 border-2 border-[#E87A90] translate-x-2 translate-y-2 opacity-30 group-hover:translate-x-0 group-hover:translate-y-0 transition-all"></span>
                        </button>
                    </div>

                    {/* PENDING JUDGMENTS SECTION - Parchment Style */}
                    <section className="mb-20">
                        <div className="flex items-center gap-4 mb-10">
                            <h2 className="text-2xl font-black text-[#E87A90] tracking-widest uppercase italic">Pending Judgments</h2>
                            <div className="h-px flex-1 bg-gradient-to-r from-[#E87A90]/40 to-transparent"></div>
                        </div>

                        {submissions.length === 0 ? (
                            <div className="relative bg-[#F5E6D3]/5 border-2 border-dashed border-[#F5E6D3]/20 rounded-lg p-20 text-center">
                                <p className="text-[#F5E6D3]/40 italic tracking-widest">The scales are balanced. No pending judgments found.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {submissions.map((submission) => (
                                    <div key={submission.id} className="relative bg-[#F5E6D3] text-[#3e2723] p-8 shadow-2xl border-l-[10px] border-[#5DBAAA] transform hover:-rotate-1 transition-all group animate-float-card">
                                        <div className="absolute inset-0 bg-parchment opacity-40"></div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <h3 className="text-xl font-black mb-1 leading-tight group-hover:text-[#E87A90] transition-colors">{submission.title}</h3>
                                                    <p className="text-xs font-bold text-[#8d6e63] uppercase tracking-wider">Explorer: {submission.userEmail.split('@')[0]}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-3xl font-black text-[#b8860b] group-hover:scale-110 transition-transform">{submission.points}</p>
                                                    <span className="text-[10px] bg-yellow-600/10 px-2 py-0.5 rounded border border-yellow-600/20 font-bold">TREASURE</span>
                                                </div>
                                            </div>
                                            <p className="text-sm italic leading-relaxed text-[#5d4037] mb-6 line-clamp-2">"{submission.description}"</p>
                                            
                                            <div className="grid grid-cols-1 gap-3 mb-6">
                                                <a href={submission.imageUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-[#5DBAAA] hover:underline flex items-center gap-2">
                                                    🔍 Examine Evidence Scroll
                                                </a>
                                            </div>

                                            <button 
                                                onClick={() => { setSelectedSubmission(submission); setShowReviewModal(true); }}
                                                className="w-full py-3 bg-[#5d4037] text-[#F5E6D3] font-bold text-xs tracking-widest uppercase transition-all hover:bg-[#E87A90]"
                                            >
                                                Pass Judgment
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* YOUR FORGED QUESTS SECTION */}
                    <section className="mb-20">
                        <div className="flex items-center gap-4 mb-10">
                            <h2 className="text-2xl font-black text-[#5DBAAA] tracking-widest uppercase italic">Your Forged Quests</h2>
                            <div className="h-px flex-1 bg-gradient-to-r from-[#5DBAAA]/40 to-transparent"></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {tasks.filter(t => t.createdBy === userInfo?.userEmail).map((task) => (
                                <div key={task.id} className="group relative bg-gradient-to-br from-[#1a1520]/70 to-[#0a0510]/70 backdrop-blur-lg p-8 border-2 border-[#E87A90]/15 rounded-lg shadow-2xl transition-all duration-700 hover:-translate-y-4 hover:border-[#E87A90]/40">
                                    <div className="flex justify-between items-start mb-6">
                                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded ${task.status === 'active' ? 'bg-[#5DBAAA]/20 text-[#5DBAAA]' : 'bg-red-900/40 text-red-400'}`}>
                                            {task.status}
                                        </span>
                                        <p className="text-2xl font-black text-[#E87A90]">{task.points}</p>
                                    </div>
                                    <h3 className="text-lg font-black text-[#F5E6D3] mb-3 uppercase tracking-wider group-hover:text-[#E87A90] transition-colors">{task.title}</h3>
                                    <p className="text-xs text-[#F5E6D3]/60 mb-6 line-clamp-3 leading-relaxed italic">"{task.description}"</p>
                                    
                                    <div className="flex justify-between items-center mb-8 border-t border-[#F5E6D3]/10 pt-4">
                                        <span className="text-[10px] font-bold text-[#5DBAAA] uppercase tracking-widest">{task.category}</span>
                                        <span className="text-[10px] text-[#F5E6D3]/30">{new Date(task.createdAt).toLocaleDateString()}</span>
                                    </div>

                                    <div className="flex gap-2">
                                        <button onClick={() => openEditModal(task)} className="flex-1 p-2 bg-[#F5E6D3]/5 border border-[#F5E6D3]/10 text-[#F5E6D3] hover:bg-[#F5E6D3] hover:text-[#1a0e0a] transition-all"><HiPencilAlt className="mx-auto" /></button>
                                        {task.status === 'active' && (
                                            <button onClick={() => handleSetInactive(task.id)} className="flex-1 p-2 bg-[#F5E6D3]/5 border border-[#F5E6D3]/10 text-[#F5E6D3] hover:bg-orange-500/20 hover:text-orange-400 transition-all"><HiPause className="mx-auto" /></button>
                                        )}
                                        <button onClick={() => handleDeleteTask(task.id)} className="flex-1 p-2 bg-[#F5E6D3]/5 border border-[#F5E6D3]/10 text-[#F5E6D3] hover:bg-red-500/20 hover:text-red-400 transition-all"><HiTrash className="mx-auto" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </main>

            {/* MODALS - Styled as Parchment/Elder Scrolls */}
            {(showCreateTaskModal || showEditTaskModal) && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fadeIn">
                    <div className="relative bg-[#F5E6D3] text-[#3e2723] max-w-2xl w-full shadow-[0_30px_90px_rgba(0,0,0,0.8)] border-l-[12px] border-[#E87A90] animate-scaleIn">
                        <div className="absolute inset-0 bg-parchment opacity-40"></div>
                        <div className="relative z-10 p-10">
                            <h2 className="text-3xl font-black text-[#E87A90] tracking-widest uppercase italic mb-8 flex items-center gap-3">
                                {showCreateTaskModal ? '✨ Forge New Quest' : '✏️ Reshape Quest'}
                            </h2>
                            
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#8d6e63] mb-2">Quest Title</label>
                                    <input 
                                        type="text" 
                                        value={showCreateTaskModal ? newTask.title : editTask.title} 
                                        onChange={(e) => showCreateTaskModal ? setNewTask({...newTask, title: e.target.value}) : setEditTask({...editTask, title: e.target.value})}
                                        className="w-full bg-white/50 border-2 border-[#8d6e63]/20 p-4 focus:border-[#E87A90] focus:outline-none transition-all font-bold" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#8d6e63] mb-2">Description</label>
                                    <textarea 
                                        rows={4} 
                                        value={showCreateTaskModal ? newTask.description : editTask.description} 
                                        onChange={(e) => showCreateTaskModal ? setNewTask({...newTask, description: e.target.value}) : setEditTask({...editTask, description: e.target.value})}
                                        className="w-full bg-white/50 border-2 border-[#8d6e63]/20 p-4 focus:border-[#E87A90] focus:outline-none transition-all italic" 
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#8d6e63] mb-2">Treasure Points</label>
                                        <input 
                                            type="number" 
                                            value={showCreateTaskModal ? newTask.points : editTask.points} 
                                            onChange={(e) => showCreateTaskModal ? setNewTask({...newTask, points: parseInt(e.target.value) || 0}) : setEditTask({...editTask, points: parseInt(e.target.value) || 0})}
                                            className="w-full bg-white/50 border-2 border-[#8d6e63]/20 p-4 font-black" 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#8d6e63] mb-2">Category</label>
                                        <select 
                                            value={showCreateTaskModal ? newTask.category : editTask.category} 
                                            onChange={(e) => showCreateTaskModal ? setNewTask({...newTask, category: e.target.value}) : setEditTask({...editTask, category: e.target.value})}
                                            className="w-full bg-white/50 border-2 border-[#8d6e63]/20 p-4 font-bold"
                                        >
                                            <option value="general">General</option>
                                            <option value="coding">Coding</option>
                                            <option value="design">Design</option>
                                            <option value="writing">Writing</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-10 flex gap-4">
                                <button 
                                    onClick={showCreateTaskModal ? handleCreateTask : handleEditTask}
                                    className="flex-1 py-4 bg-[#5d4037] text-[#F5E6D3] font-black tracking-widest uppercase hover:bg-[#E87A90] transition-all shadow-xl"
                                >
                                    {createTaskLoading || editTaskLoading ? 'Working...' : (showCreateTaskModal ? 'Seal Scroll' : 'Update Scroll')}
                                </button>
                                <button onClick={() => { setShowCreateTaskModal(false); setShowEditTaskModal(false); }} className="px-8 py-4 bg-transparent border-2 border-[#8d6e63] text-[#8d6e63] font-bold uppercase hover:bg-[#8d6e63] hover:text-[#F5E6D3] transition-all">Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showReviewModal && selectedSubmission && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fadeIn">
                    <div className="relative bg-[#F5E6D3] text-[#3e2723] max-w-2xl w-full shadow-[0_30px_90px_rgba(0,0,0,0.8)] border-l-[12px] border-[#5DBAAA] animate-scaleIn">
                        <div className="absolute inset-0 bg-parchment opacity-40"></div>
                        <div className="relative z-10 p-10">
                            <h2 className="text-3xl font-black text-[#5DBAAA] tracking-widest uppercase italic mb-8">⚖️ Pass Judgment</h2>
                            
                            <div className="bg-white/30 border border-[#5DBAAA]/20 p-6 rounded-sm mb-6">
                                <h3 className="text-lg font-black uppercase mb-1">{selectedSubmission.title}</h3>
                                <p className="text-xs font-bold text-[#8d6e63]">FROM: {selectedSubmission.userEmail}</p>
                            </div>

                            <div className="space-y-4 mb-8">
                                <p className="text-sm italic text-[#5d4037]">"{selectedSubmission.description}"</p>
                                <div className="p-3 bg-white/40 border-l-4 border-[#5DBAAA] text-xs font-bold text-[#5d4037]">
                                    Evidence Details: {selectedSubmission.submissionDetails || 'No additional details provided.'}
                                </div>
                                <a href={selectedSubmission.imageUrl} target="_blank" rel="noopener noreferrer" className="inline-block px-4 py-2 bg-[#5DBAAA] text-white text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all">🔍 Open Evidence Link</a>
                            </div>

                            <textarea 
                                placeholder="Elder's Commentary (Optional)..."
                                value={reviewComments}
                                onChange={(e) => setReviewComments(e.target.value)}
                                rows={3}
                                className="w-full bg-white/50 border-2 border-[#8d6e63]/20 p-4 focus:border-[#5DBAAA] focus:outline-none transition-all italic mb-8"
                            />

                            <div className="flex gap-4">
                                <button onClick={() => handleReviewSubmission('approve')} className="flex-1 py-4 bg-[#5DBAAA] text-white font-black tracking-widest uppercase hover:brightness-110 transition-all shadow-xl">Approve</button>
                                <button onClick={() => handleReviewSubmission('reject')} className="flex-1 py-4 bg-red-800 text-white font-black tracking-widest uppercase hover:brightness-110 transition-all shadow-xl">Reject</button>
                                <button onClick={() => setShowReviewModal(false)} className="px-8 py-4 bg-transparent border-2 border-[#8d6e63] text-[#8d6e63] font-bold uppercase hover:bg-[#8d6e63] hover:text-[#F5E6D3] transition-all">Defer</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx global>{`
                .bg-parchment { background-image: url("https://www.transparenttextures.com/patterns/old-map.png"); }
                .bg-noise { background-image: url("https://www.transparenttextures.com/patterns/stardust.png"); }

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
                @keyframes reveal-text {
                    from { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
                    to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
                }
                @keyframes draw-line {
                    from { stroke-dasharray: 0 500; opacity: 0; }
                    to { stroke-dasharray: 500 0; opacity: 1; }
                }
                @keyframes shimmer-vintage {
                    0% { background-position: -200% center; filter: brightness(0.9); }
                    50% { filter: brightness(1.2); }
                    100% { background-position: 200% center; filter: brightness(0.9); }
                }
                @keyframes float-card {
                    0%, 100% { transform: translateY(0) rotate(-0.5deg); }
                    50% { transform: translateY(-8px) rotate(0.5deg); }
                }
                @keyframes scaleIn {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }

                .animate-float-slow { animation: float-slow 15s ease-in-out infinite; }
                .animate-float-slow-reverse { animation: float-slow-reverse 15s ease-in-out infinite; }
                .animate-grain { animation: grain 1.2s steps(4) infinite; }
                .animate-reveal-text { animation: reveal-text 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; }
                .animate-draw-line { animation: draw-line 2s ease-out 1.2s forwards; }
                .animate-shimmer-vintage {
                    background-size: 200% auto;
                    animation: shimmer-vintage 5s linear infinite;
                }
                .animate-float-card { animation: float-card 6s ease-in-out infinite; }
                .animate-scaleIn { animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-slideDown { animation: slideDown 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
                .animate-spin-slow { animation: spin 8s linear infinite; }

                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes slideDown { from { opacity: 0; transform: translateY(-50px); } to { opacity: 1; transform: translateY(0); } }

                .delay-200 { animation-delay: 0.2s; }
            `}</style>
        </div>
    );
}