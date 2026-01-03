import { useState, useEffect } from 'react';
import { Award, Trophy, Star, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { client } from '../lib/sanity';
import AchievementBadge from '../components/gamification/AchievementBadge';
import PointsDisplay from '../components/gamification/PointsDisplay';
import StreakTracker from '../components/gamification/StreakTracker';

export default function Achievements() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [achievements, setAchievements] = useState<any[]>([]);
    const [unlockedAchievements, setUnlockedAchievements] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'unlocked' | 'locked'>('all');
    const [filterRarity, setFilterRarity] = useState<string>('all');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated && currentUser) {
            fetchAchievements();
        }
    }, [isAuthenticated, currentUser]);

    const fetchAchievements = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            const data = await client.fetch(`{
                "achievements": *[_type == "achievement"] | order(rarity desc, points desc),
                "unlocked": *[_type == "studentAchievement" && student._ref == $studentId]{
                    achievement->{_id},
                    unlockedAt,
                    "achievementId": achievement._ref
                },
                "stats": *[_type == "lmsStudent" && _id == $studentId][0]{
                    totalPoints,
                    level,
                    "streak": *[_type == "studentStreak" && student._ref == $studentId][0]{
                        currentStreak,
                        longestStreak,
                        lastActivityDate
                    }
                }
            }`, { studentId: currentUser._id });

            setAchievements(data.achievements || []);
            setUnlockedAchievements(data.unlocked || []);
            setStats(data.stats || { totalPoints: 0, level: 1, streak: { currentStreak: 0, longestStreak: 0 } });
        } catch (error) {
            console.error('Error fetching achievements:', error);
            setAchievements([]);
            setUnlockedAchievements([]);
            setStats({ totalPoints: 0, level: 1, streak: { currentStreak: 0, longestStreak: 0 } });
        } finally {
            setIsLoading(false);
        }
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading achievements...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        window.location.href = '/lms/login';
        return null;
    }

    const filteredAchievements = achievements.filter(achievement => {
        const isUnlocked = unlockedAchievements.some(u => u.achievementId === achievement._id);

        if (filterStatus === 'unlocked' && !isUnlocked) return false;
        if (filterStatus === 'locked' && isUnlocked) return false;
        if (filterRarity !== 'all' && achievement.rarity !== filterRarity) return false;
        if (searchQuery && !achievement.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;

        return true;
    });

    const completionPercentage = achievements.length > 0
        ? Math.round((unlockedAchievements.length / achievements.length) * 100)
        : 0;

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900 pb-12">
            <div className="container mx-auto px-6">
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <Trophy className="w-10 h-10 text-yellow-600" />
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Achievements</h1>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">Unlock badges and earn rewards as you learn</p>
                </div>

                <div className="grid lg:grid-cols-4 gap-6 mb-8">
                    <div className="lg:col-span-3">
                        <div className="grid md:grid-cols-3 gap-6 mb-6">
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <Award className="w-6 h-6 text-blue-600" />
                                    <h3 className="font-bold text-gray-900 dark:text-white">Completion</h3>
                                </div>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{completionPercentage}%</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{unlockedAchievements.length}/{achievements.length} unlocked</p>
                            </div>

                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <Star className="w-6 h-6 text-yellow-600" />
                                    <h3 className="font-bold text-gray-900 dark:text-white">Total Points</h3>
                                </div>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.totalPoints || 0}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Level {stats?.level || 1}</p>
                            </div>

                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <Trophy className="w-6 h-6 text-orange-600" />
                                    <h3 className="font-bold text-gray-900 dark:text-white">Current Streak</h3>
                                </div>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.streak?.currentStreak || 0}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Best: {stats?.streak?.longestStreak || 0} days</p>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                            <div className="flex flex-wrap gap-4 items-center justify-between">
                                <div className="flex-1 min-w-[200px]">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search achievements..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value as any)}
                                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="all">All Status</option>
                                        <option value="unlocked">Unlocked</option>
                                        <option value="locked">Locked</option>
                                    </select>

                                    <select
                                        value={filterRarity}
                                        onChange={(e) => setFilterRarity(e.target.value)}
                                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="all">All Rarity</option>
                                        <option value="common">Common</option>
                                        <option value="rare">Rare</option>
                                        <option value="epic">Epic</option>
                                        <option value="legendary">Legendary</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredAchievements.map((achievement) => {
                                const unlock = unlockedAchievements.find(u => u.achievementId === achievement._id);
                                return (
                                    <AchievementBadge
                                        key={achievement._id}
                                        achievement={achievement}
                                        isUnlocked={!!unlock}
                                        unlockedAt={unlock?.unlockedAt}
                                        size="md"
                                    />
                                );
                            })}
                        </div>

                        {filteredAchievements.length === 0 && (
                            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                                <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                <p>No achievements found matching your filters</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <PointsDisplay
                            totalPoints={stats?.totalPoints || 0}
                            level={stats?.level || 1}
                            pointsToNextLevel={((stats?.level || 1) + 1) * 500 - (stats?.totalPoints || 0)}
                            levelName={`Level ${stats?.level || 1} Learner`}
                            variant="detailed"
                        />

                        {stats?.streak && (
                            <StreakTracker
                                currentStreak={stats.streak.currentStreak || 0}
                                longestStreak={stats.streak.longestStreak || 0}
                                lastActivityDate={stats.streak.lastActivityDate}
                                weeklyActivity={[]}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
