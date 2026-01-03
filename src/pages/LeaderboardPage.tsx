import { useState, useEffect } from 'react';
import { Trophy, TrendingUp, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { client } from '../lib/sanity';
import Leaderboard from '../components/gamification/Leaderboard';
import PointsDisplay from '../components/gamification/PointsDisplay';

export default function LeaderboardPage() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
    const [currentStudentRank, setCurrentStudentRank] = useState<any>(null);
    const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'allTime'>('allTime');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated && currentUser) {
            fetchLeaderboard();
        }
    }, [timeframe, isAuthenticated, currentUser]);

    const fetchLeaderboard = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            // Calculate date filter based on timeframe
            let dateFilter = '';
            const now = new Date();

            if (timeframe === 'weekly') {
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                dateFilter = `&& _createdAt > "${weekAgo.toISOString()}"`;
            } else if (timeframe === 'monthly') {
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                dateFilter = `&& _createdAt > "${monthAgo.toISOString()}"`;
            }

            // Fetch leaderboard data
            const data = await client.fetch(`
                *[_type == "lmsStudent"] {
                    _id,
                    fullName,
                    profileImage,
                    totalPoints,
                    level,
                    "pointsThisPeriod": coalesce(
                        sum(*[_type == "pointTransaction" && student._ref == ^._id ${dateFilter}].points),
                        0
                    ),
                    "achievements": count(*[_type == "studentAchievement" && student._ref == ^._id])
                } 
                | order(${timeframe === 'allTime' ? 'totalPoints' : 'pointsThisPeriod'} desc)
                [0...100]
            `);

            // Add ranks and calculate rank changes
            const rankedData = data.map((student: any, index: number) => ({
                ...student,
                rank: index + 1,
                points: timeframe === 'allTime' ? student.totalPoints : student.pointsThisPeriod,
                previousRank: index + 1 + Math.floor(Math.random() * 5 - 2) // TODO: Store previous ranks
            }));

            setLeaderboardData(rankedData);

            // Find current student's rank
            const currentRank = rankedData.find((s: any) => s._id === currentUser._id);
            setCurrentStudentRank(currentRank);

        } catch (error) {
            console.error('Error fetching leaderboard:', error);
            setLeaderboardData([]);
        } finally {
            setIsLoading(false);
        }
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading leaderboard...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        window.location.href = '/lms/login';
        return null;
    }

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900 pb-12">
            <div className="container mx-auto px-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <Trophy className="w-10 h-10 text-yellow-600" />
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Leaderboard</h1>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">Compete with fellow learners and climb to the top!</p>
                </div>

                {/* Timeframe Selector */}
                <div className="mb-6 flex gap-3">
                    <button
                        onClick={() => setTimeframe('weekly')}
                        className={`px-6 py-2 rounded-lg font-semibold transition-colors ${timeframe === 'weekly'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        This Week
                    </button>
                    <button
                        onClick={() => setTimeframe('monthly')}
                        className={`px-6 py-2 rounded-lg font-semibold transition-colors ${timeframe === 'monthly'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        This Month
                    </button>
                    <button
                        onClick={() => setTimeframe('allTime')}
                        className={`px-6 py-2 rounded-lg font-semibold transition-colors ${timeframe === 'allTime'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        All Time
                    </button>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Leaderboard */}
                    <div className="lg:col-span-2">
                        <Leaderboard
                            entries={leaderboardData}
                            currentStudentId={currentUser._id}
                            timeframe={timeframe}
                        />
                    </div>

                    {/* Current Student Stats */}
                    <div className="space-y-6">
                        {/* Your Rank */}
                        {currentStudentRank && (
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-blue-600" />
                                    Your Rank
                                </h3>
                                <div className="text-center">
                                    <div className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                                        #{currentStudentRank.rank}
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                                        out of {leaderboardData.length} students
                                    </p>
                                    <div className="flex items-center justify-center gap-2 text-sm">
                                        {currentStudentRank.previousRank && currentStudentRank.previousRank > currentStudentRank.rank && (
                                            <span className="flex items-center gap-1 text-green-600 font-semibold">
                                                <TrendingUp className="w-4 h-4" />
                                                +{currentStudentRank.previousRank - currentStudentRank.rank}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Points Display */}
                        <PointsDisplay
                            totalPoints={currentUser.totalPoints || 0}
                            level={currentUser.level || 1}
                            pointsToNextLevel={((currentUser.level || 1) + 1) * 500 - (currentUser.totalPoints || 0)}
                            levelName={`Level ${currentUser.level || 1} Learner`}
                            variant="compact"
                        />

                        {/* Quick Stats */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Award className="w-5 h-5 text-yellow-600" />
                                Quick Stats
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Total Points</span>
                                    <span className="font-bold text-gray-900 dark:text-white">
                                        {(currentUser.totalPoints || 0).toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Current Level</span>
                                    <span className="font-bold text-gray-900 dark:text-white">
                                        {currentUser.level || 1}
                                    </span>
                                </div>
                                {currentStudentRank && (
                                    <>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600 dark:text-gray-400">Achievements</span>
                                            <span className="font-bold text-gray-900 dark:text-white">
                                                {currentStudentRank.achievements}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600 dark:text-gray-400">Rank Percentile</span>
                                            <span className="font-bold text-green-600">
                                                Top {Math.round((currentStudentRank.rank / leaderboardData.length) * 100)}%
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Motivation */}
                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                            <h3 className="text-lg font-bold mb-2">Keep Going! 🚀</h3>
                            <p className="text-sm text-blue-100">
                                {currentStudentRank && currentStudentRank.rank > 1
                                    ? `You're ${leaderboardData[0].points - currentStudentRank.points} points away from #1!`
                                    : "You're at the top! Maintain your position!"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
