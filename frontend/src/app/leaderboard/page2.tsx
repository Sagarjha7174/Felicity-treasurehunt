"use client";
import React, { useState, useEffect, useCallback } from 'react';

// --- IMPORTANT: PLACEHOLDERS FOR COMPILATION ---
// 1. BACKEND URL: Must be reverted to 'import { BACKEND } from "@/config";' in your Next.js project.
import { BACKEND } from "@/config";
const TOP_RANK_LIMIT = 10;
const LEADERBOARD_PATH = '/leaderboard';
const DASHBOARD_PATH = '/userdash';
const TASKS_PATH = '/tasks';

interface LeaderboardEntry {
    id: string;
    name: string;
    score: number;
    userId: string;
    rank: number;
}

// --- Custom Component Substitutes (To replace Flowbite and React Icons for canvas stability) ---
// In your project, replace these with imports from 'flowbite-react' and 'react-icons/hi'.

const CustomSpinner: React.FC = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

// Simplified Icons
const Icon: React.FC<{ d: string, className?: string }> = ({ d, className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`w-6 h-6 ${className}`}>
        <path d={d} />
    </svg>
);
const HiSparkles = (props: any) => <Icon d="M10.5 15.75L21 21m-9-5.25L7.5 21m4.5-5.25l-7.5 5.25M6 10.5h12M4.5 7.5h15" className={props.className} />;
const HiOutlineRefresh = (props: any) => {
    const path = "M16.023 9.348h4.992v-.001M2.985 19.648v.001A8.988 8.988 0 0015 13.985V6.45L12 9.45l2.023-2.022M13 2.023l2.022 2.023M16.023 9.348l2.022-2.023M16.023 9.348l-2.022 2.023";
    return <Icon d={path} className={props.className} />;
};
const HiStar = (props: any) => <Icon d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" className={props.className} />;
const HiChevronDoubleDown = (props: any) => <Icon d="M19.5 5.25l-7.5 7.5-7.5-7.5m15 6l-7.5 7.5-7.5-7.5" className={props.className} />;
const HiOutlineLockClosed = (props: any) => <Icon d="M16.5 10.5V7.5a4.5 4.5 0 10-9 0v3h9zm2.25 0h-13.5v9h13.5v-9z" className={props.className} />;

// Helper Component Wrappers
const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = '' }) => (
    <div className={`max-w-4xl mx-auto rounded-xl p-6 bg-gray-900 border border-gray-700 shadow-2xl ${className}`}>
        {children}
    </div>
);
const Button: React.FC<{ onClick: () => void, disabled: boolean, children: React.ReactNode, className?: string }> = ({ onClick, disabled, children, className = '' }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`px-3 py-1.5 rounded-lg font-bold text-xs transition duration-150 ease-in-out shadow-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${className}`}
    >
        {children}
    </button>
);
const Badge: React.FC<{ children: React.ReactNode, color: 'info' | 'failure' }> = ({ children, color }) => {
    const colorClasses = color === 'failure'
        ? 'bg-red-900/50 text-red-300 border border-red-700'
        : 'bg-blue-900/50 text-blue-300 border border-blue-700';
    return (
        <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${colorClasses}`}>
            {children}
        </span>
    );
};

// --- NEW Custom Navbar Component ---
const CustomNavbar: React.FC = () => {
    const links = [
        { name: 'Dashboard', href: DASHBOARD_PATH },
        { name: 'Leaderboard', href: LEADERBOARD_PATH },
        { name: 'Tasks', href: TASKS_PATH },
    ];
    // In a real Next.js app, you'd use usePathname() here.
    const currentPath = LEADERBOARD_PATH; 

    return (
        <nav className="w-full bg-gray-800/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-40 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex-shrink-0 text-xl font-extrabold text-white tracking-widest">
                        INFINIUM
                    </div>
                    <div className="flex space-x-6">
                        {links.map((link) => {
                            const isActive = link.href === currentPath;
                            return (
                                <a
                                    key={link.name}
                                    href={link.href}
                                    className={`
                                        text-sm font-semibold transition duration-150 ease-in-out
                                        ${isActive 
                                            ? 'text-blue-400 border-b-2 border-blue-400 pb-1' 
                                            : 'text-gray-400 hover:text-white hover:border-b-2 hover:border-gray-500 pb-1'
                                        }
                                    `}
                                >
                                    {link.name}
                                </a>
                            );
                        })}
                    </div>
                </div>
            </div>
        </nav>
    );
};

// --- Mock Backend Fetch (Simulates successful API call) ---
// const mockFetchLeaderboardData = (userId: string, isAuthenticated: boolean) => {
//     // This data structure matches the structure returned by the backend/endpoints/leaderboard.js file
//     const mockDatabase = [
//         { userId: 'u1', name: 'Alice', score: 120, rank: 1 },
//         { userId: 'u2', name: 'Bob', score: 110, rank: 2 },
//         { userId: 'u3', name: 'Charlie', score: 100, rank: 3 },
//         { userId: 'u4', name: 'David', score: 90, rank: 4 },
//         { userId: 'u5', name: 'Eve', score: 85, rank: 5 },
//         { userId: 'u6', name: 'Frank', score: 80, rank: 6 },
//         { userId: 'u7', name: 'Grace', score: 75, rank: 7 },
//         { userId: 'u8', name: 'Hannah', score: 70, rank: 8 },
//         { userId: 'u9', name: 'Ivan', score: 65, rank: 9 },
//         { userId: 'u10', name: 'Jack', score: 60, rank: 10 },
//         { userId: 'u11', name: 'User 11', score: 58, rank: 11 },
//         { userId: 'u12', name: 'User 12', score: 55, rank: 12 },
//         // Current user for authenticated test
//         { userId: 'auth_user_13', name: 'Felicity Player (YOU)', score: 50, rank: 13 },
//         { userId: 'u14', name: 'User 14', score: 45, rank: 14 },
//     ];

//     // Determine the user's entry for the frontend to highlight
//     let currentUserEntry = isAuthenticated
//         ? mockDatabase.find(e => e.userId === 'auth_user_13') // Test with rank 13
//         : null;

//     // The backend should always return the top N public entries
//     const rankedData = mockDatabase.slice(0, TOP_RANK_LIMIT);

//     return new Promise(resolve => {
//         setTimeout(() => {
//             resolve({
//                 rankedData,
//                 currentUserEntry: currentUserEntry || null,
//             });
//         }, 300); // Simulate API delay
//     });
// };


// --- Main App Component ---
export default function LeaderboardPage() {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    // Initialize with mock auth status for display test
    //const [userId, setUserId] = useState<string | null>('auth_user_13');
    const [isAuthenticated, setIsAuthenticated] = useState(true); // Set to true to test the visibility logic

    const [userEntry, setUserEntry] = useState<LeaderboardEntry | null>(null);

    // 1. Initial Authentication Mock (Bypassing real /verify-login fetch)
    // This is for demonstration. In your project, the original verification logic should run here.
    

    // 2. Data Fetching (Uses mock data for canvas preview)
    // const fetchLeaderboard = useCallback(async () => {
    //     if (!userId) return;

    //     try {
    //         // const res = await fetch(`${BACKEND}/leaderboard?userId=${userId}&isAuthenticated=${isAuthenticated}`, {credentials: 'include',});
    //         // const { rankedData, currentUserEntry } = await res.json();

    //         // const data: any = await mockFetchLeaderboardData(userId, isAuthenticated);
    //         // const { rankedData, currentUserEntry } = data;
    //         // const res = await fetch(
    //         // `${BACKEND}/leaderboard?userId=${userId}&isAuthenticated=${isAuthenticated}`,
    //         // {
    //         //     method: 'GET',
    //         //     credentials: 'include', // keep if using cookies/session
    //         // }
    //         // );

    //         // if (!res.ok) throw new Error('Failed to fetch leaderboard data');

    //         // const { rankedData, currentUserEntry } = await res.json();


    //         // --- Client-Side Access Control Logic (Applying strict limit) ---
            

    //         let finalLeaderboard = [...rankedData];

    //         if (isAuthenticated && currentUserEntry) {
    //             setUserEntry(currentUserEntry);

    //             // Check if the authenticated user is NOT in the top list returned
    //             const isUserInTopList = rankedData.some((entry: LeaderboardEntry) => entry.userId === currentUserEntry.userId);

    //             if (currentUserEntry.rank > TOP_RANK_LIMIT && !isUserInTopList) {
    //                 // Add a visual separator
    //                 finalLeaderboard.push({ id: 'separator', name: 'separator', score: -1, userId: 'separator', rank: -1 });
    //                 // Add the user's specific entry
    //                 finalLeaderboard.push(currentUserEntry);
    //             }
    //         }

    //         setLeaderboard(finalLeaderboard);
    //     } catch (error) {
    //         console.error('Error fetching leaderboard data:', error);
    //     } finally {
    //         setLoading(false);
    //     }
    // }, [userId, isAuthenticated]);
    const fetchLeaderboard = useCallback(async () => {
        try {
            setLoading(true);

            const [leaderboardRes, statsRes] = await Promise.all([
                fetch(`${BACKEND}/api/leaderboard`, {
                    method: 'GET',
                    credentials: 'include'
                }),
                fetch(`${BACKEND}/api/my-points`, {
                    method: 'GET',
                    credentials: 'include'
                })
            ]);

            if (!leaderboardRes.ok || !statsRes.ok) {
                throw new Error('Failed to fetch leaderboard or stats');
            }

            const leaderboardData = await leaderboardRes.json();
            const statsData = await statsRes.json();

            // Convert backend data into our display structure
            const formattedData = leaderboardData.map((entry: any) => ({
                id: entry.userEmail,
                name: entry.userEmail.split('@')[0],
                score: entry.totalPoints,
                userId: entry.userEmail,
                rank: entry.rank
            }));

            setLeaderboard(formattedData);

            if (statsData) {
                setUserEntry({
                    id: 'current',
                    name: 'You',
                    score: statsData.points,
                    userId: 'current',
                    rank: statsData.rank
                });
            }

        } catch (err) {
            console.error('Error fetching leaderboard:', err);
        } finally {
            setLoading(false);
        }
    }, []);


    // Set up polling (simulating real-time updates)
    // useEffect(() => {
    //     let interval: NodeJS.Timeout;
    //     if (userId) {
    //         fetchLeaderboard();
    //         interval = setInterval(fetchLeaderboard, 30000); // Poll every 30 seconds
    //     }
    //     return () => {
    //         if (interval) clearInterval(interval);
    //     };
    // }, [userId, fetchLeaderboard]);
    useEffect(() => {
        fetchLeaderboard();
        const interval = setInterval(fetchLeaderboard, 30000);
        return () => clearInterval(interval);
    }, [fetchLeaderboard]);


    // 3. Component Rendering
    const scores = leaderboard.filter(e => e.id !== 'separator').map(e => e.score);
    const currentMaxScore = scores.length ? Math.max(...scores) : 1;

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-900 text-white">
                <CustomSpinner />
                <p className="ml-4">Checking authentication and loading data...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            <CustomNavbar />

            <div className="p-4 sm:p-8 pt-4"> {/* Adjusted padding after Navbar */}
                {/* Header with clean professional design */}
                <header className="text-center mb-12 animate-fade-in">
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-3">
                        Infinium Treasure Hunt Leaderboard
                    </h1>
                    <p className="text-sm sm:text-base text-gray-400 font-normal">
                        {isAuthenticated
                            ? 'Track your progress and compete with other players'
                            : `Viewing Top ${TOP_RANK_LIMIT} players. Sign in to see your full stats.`}
                    </p>
                </header>

                {/* User Info Card with professional design */}
                {isAuthenticated && userEntry && (
                    <div className="max-w-5xl mx-auto mb-10 animate-slide-up">
                        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 shadow-xl">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-2">Your Performance</h3>
                                    <p className="text-2xl font-bold text-white">{userEntry.name}</p>
                                </div>
                                <div className="flex items-center gap-8">
                                    <div className="text-center">
                                        <p className="text-sm font-medium text-gray-400 mb-2">Current Rank</p>
                                        <p className="text-4xl font-bold text-blue-400">#{userEntry.rank}</p>
                                    </div>
                                    <div className="h-16 w-px bg-gray-700"></div>
                                    <div className="text-center">
                                        <p className="text-sm font-medium text-gray-400 mb-2">Total Score</p>
                                        <p className="text-4xl font-bold text-green-400">{userEntry.score}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {!isAuthenticated && (
                    <div className="max-w-5xl mx-auto mb-10 animate-slide-up">
                        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-yellow-600/30 rounded-xl p-5 text-center">
                            <p className="font-medium flex items-center justify-center text-gray-200 text-base">
                                <HiOutlineLockClosed className="w-5 h-5 mr-2 text-yellow-500" />
                                Sign in to view your rank if you are below the Top {TOP_RANK_LIMIT}
                            </p>
                        </div>
                    </div>
                )}

                {/* Top 3 Podium with enhanced styling */}
                {leaderboard.length > 0 && (
                    <div className="max-w-5xl mx-auto mb-12 animate-fade-in-delayed">
                        <h2 className="text-2xl font-bold text-center mb-8 text-gray-200">
                            Top 3 Leaderboard
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 items-end justify-items-center">
                            {[leaderboard[1], leaderboard[0], leaderboard[2]].map((user, idx) => {
                                if (!user) return null;
                                const isCurrentUser = !!userEntry && user.userId === userEntry.userId;
                                const actualRank = user.rank;

                                const podiumConfig: { [key: number]: {
                                    height: string,
                                    gradient: string,
                                    glow: string,
                                    ring: string,
                                    order: number,
                                    shadow: string
                                }} = {
                                    1: {
                                        height: 'h-72',
                                        gradient: 'from-yellow-400 to-yellow-600',
                                        glow: 'shadow-yellow-500/50',
                                        ring: 'ring-yellow-400',
                                        order: 2,
                                        shadow: 'shadow-2xl shadow-yellow-500/30'
                                    },
                                    2: {
                                        height: 'h-56',
                                        gradient: 'from-gray-300 to-gray-500',
                                        glow: 'shadow-gray-400/50',
                                        ring: 'ring-gray-300',
                                        order: 1,
                                        shadow: 'shadow-xl shadow-gray-400/20'
                                    },
                                    3: {
                                        height: 'h-52',
                                        gradient: 'from-amber-600 to-amber-800',
                                        glow: 'shadow-amber-600/50',
                                        ring: 'ring-amber-500',
                                        order: 3,
                                        shadow: 'shadow-xl shadow-amber-600/20'
                                    },
                                };

                                const config = podiumConfig[actualRank];

                                return (
                                    <div
                                        key={user.id}
                                        className={`flex flex-col items-center w-full max-w-xs transition-all duration-500 hover:scale-105 ${isCurrentUser ? 'scale-105' : ''}`}
                                        style={{ order: config.order }}
                                    >
                                        <div className="relative mb-4">
                                            <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${config.gradient} shadow-lg flex items-center justify-center border-3 ${config.ring}`}>
                                                <span className="text-4xl font-bold text-white">#{actualRank}</span>
                                            </div>
                                        </div>
                                        <div className={`w-full ${config.height} bg-gradient-to-t ${config.gradient} rounded-t-xl shadow-lg flex flex-col items-center justify-start pt-6 px-4 border-t-2 ${config.ring}`}>
                                            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 w-full text-center">
                                                <span className="text-lg font-bold text-white block mb-1 leading-tight">
                                                    {user.name}
                                                </span>
                                                <div className="mt-2 pt-2 border-t border-white/20">
                                                    <span className="text-2xl font-bold text-white">{user.score}</span>
                                                    <span className="text-xs text-white/70 block">points</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Leaderboard Table with professional design */}
                <div className="max-w-5xl mx-auto animate-slide-up-delayed">
                    <div className="bg-gray-800 rounded-xl p-6 shadow-xl border border-gray-700">
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                            <h2 className="text-2xl font-bold text-white">
                                All Players
                            </h2>
                            <Button
                                onClick={fetchLeaderboard}
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 px-4 py-2"
                            >
                                {loading ? <CustomSpinner /> : <HiOutlineRefresh className="mr-2 h-5 w-5" />}
                                {loading ? 'Refreshing...' : 'Refresh'}
                            </Button>
                        </div>
                        <div className="overflow-x-auto rounded-lg border border-gray-700">
                            <table className="min-w-full text-left text-sm">
                                <thead className="text-xs uppercase bg-gray-700 text-gray-300 border-b border-gray-700">
                                    <tr>
                                        <th scope="col" className="p-4 font-bold">Rank</th>
                                        <th scope="col" className="p-4 font-bold">Hunter</th>
                                        <th scope="col" className="p-4 font-bold">Score</th>
                                        <th scope="col" className="p-4 font-bold hidden sm:table-cell">Progress</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaderboard.filter(h => (h.rank >= 4 || h.id === 'separator')).map((hunter, index) => {
                                        if (hunter.id === 'separator') {
                                            return (
                                                <tr key="separator-row" className="bg-gray-800">
                                                    <td colSpan={4} className="p-3 text-center text-gray-500 text-xs font-medium border-y border-gray-700">
                                                        <HiChevronDoubleDown className="inline-block h-4 w-4 mr-1"/>
                                                        Ranks {TOP_RANK_LIMIT + 1} and below
                                                        <HiChevronDoubleDown className="inline-block h-4 w-4 ml-1"/>
                                                    </td>
                                                </tr>
                                            );
                                        }

                                        const isCurrentUser = !!userEntry && hunter.userId === userEntry.userId;
                                        const isEven = index % 2 === 0;
                                        const rowClass = isEven ? 'bg-gray-800/50 hover:bg-gray-700' : 'bg-gray-800/30 hover:bg-gray-700';
                                        const percentage = ((hunter.score / currentMaxScore) * 100);

                                        return (
                                            <tr key={hunter.id} className={`${rowClass} transition-colors duration-200 border-b border-gray-700/50`}>
                                                <td className="font-bold whitespace-nowrap p-4 text-gray-300">
                                                    <span className="inline-block px-3 py-1 bg-gray-700 rounded-md">
                                                        #{hunter.rank}
                                                    </span>
                                                </td>
                                                <td className="font-medium text-white p-4">
                                                    <span className="text-base">{hunter.name}</span>
                                                </td>
                                                <td className="font-bold text-lg p-4">
                                                    <span className="text-green-400">
                                                        {hunter.score}
                                                    </span>
                                                </td>
                                                <td className="hidden sm:table-cell p-4">
                                                    <div className="w-full bg-gray-700 rounded-full h-2.5 overflow-hidden">
                                                        <div
                                                            className="h-2.5 rounded-full bg-blue-500 transition-all duration-700 ease-out"
                                                            style={{ width: `${percentage}%` }}
                                                        ></div>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        {leaderboard.length === 0 && (
                            <p className="text-center text-gray-500 py-8 text-lg">No hunters have joined the chase yet!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
