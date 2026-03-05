'use client';

import React, { useState, useEffect } from 'react';
import { Card, Spinner, Button } from 'flowbite-react';
import { DashNavbar } from '@/components/DashNav';
import { BACKEND } from '@/config';
import Link from 'next/link';

interface LeaderboardEntry {
    userEmail: string;
    totalPoints: number;
    rank: number;
    lastUpdated: string;
}

interface UserStats {
    points: number;
    rank: number;
}

export default function LeaderboardPage() {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [userStats, setUserStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch(`${BACKEND}/api/leaderboard`, {
                method: 'GET',
                credentials: 'include'
            }).then(res => res.json()),
            
            fetch(`${BACKEND}/api/my-points`, {
                method: 'GET',
                credentials: 'include'
            }).then(res => res.json())
        ])
        .then(([leaderboardData, statsData]) => {
            setLeaderboard(leaderboardData);
            setUserStats(statsData);
            setLoading(false);
        })
        .catch(error => {
            console.error('Error fetching data:', error);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <DashNavbar />
                <div className="flex justify-center items-center h-96">
                    <Spinner size="xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <DashNavbar />
            
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                        🏆 Leaderboard
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Complete tasks to earn points and climb the leaderboard!
                    </p>
                </div>

                {/* User Stats Card */}
                {userStats && (
                    <Card className="mb-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                        <div className="text-center p-4">
                            <h3 className="text-xl font-bold mb-2">Your Stats</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-3xl font-bold">{userStats.points}</p>
                                    <p className="text-sm opacity-90">Total Points</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-bold">#{userStats.rank}</p>
                                    <p className="text-sm opacity-90">Current Rank</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Action Buttons */}
                <div className="flex justify-center gap-4 mb-8">
                    <Link href="/tasks">
                        <Button color="blue" size="lg">
                            🎯 View Tasks
                        </Button>
                    </Link>
                </div>

                {/* Leaderboard */}
                <Card>
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                            Rankings
                        </h2>
                        
                        {leaderboard.length === 0 ? (
                            <p className="text-center text-gray-500">No participants yet. Be the first!</p>
                        ) : (
                            <div className="space-y-4">
                                {leaderboard.map((entry, index) => (
                                    <div 
                                        key={entry.userEmail}
                                        className={`flex items-center justify-between p-4 rounded-lg ${
                                            entry.rank <= 3 
                                                ? 'bg-gradient-to-r from-yellow-100 to-yellow-200 dark:from-yellow-900 dark:to-yellow-800' 
                                                : 'bg-gray-50 dark:bg-gray-800'
                                        }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                                                entry.rank === 1 ? 'bg-yellow-500 text-white' :
                                                entry.rank === 2 ? 'bg-gray-400 text-white' :
                                                entry.rank === 3 ? 'bg-orange-600 text-white' :
                                                'bg-blue-500 text-white'
                                            }`}>
                                                {entry.rank}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white text-lg">
                                                    {entry.userEmail.split('@')[0]}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Last active: {new Date(entry.lastUpdated).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                                {entry.totalPoints}
                                            </p>
                                            <p className="text-sm text-gray-500">points</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}