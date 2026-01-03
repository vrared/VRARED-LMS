import { Flame, Calendar, Target } from 'lucide-react';

interface StreakTrackerProps {
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: string;
    weeklyActivity: boolean[]; // Array of 7 booleans (Sunday-Saturday)
}

export default function StreakTracker({
    currentStreak,
    longestStreak,
    lastActivityDate,
    weeklyActivity
}: StreakTrackerProps) {
    const isStreakActive = () => {
        const lastActivity = new Date(lastActivityDate);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - lastActivity.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 1;
    };

    const streakActive = isStreakActive();

    const getDayName = (index: number) => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return days[index];
    };

    const getStreakColor = (streak: number) => {
        if (streak >= 30) return 'from-red-500 to-orange-500';
        if (streak >= 14) return 'from-orange-500 to-yellow-500';
        if (streak >= 7) return 'from-yellow-500 to-amber-500';
        return 'from-blue-500 to-cyan-500';
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Flame className="w-6 h-6 text-orange-500" />
                    Learning Streak
                </h3>
                {streakActive && (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                        ✓ Active
                    </span>
                )}
            </div>

            {/* Current Streak Display */}
            <div className="flex items-center justify-center mb-6">
                <div className={`relative w-32 h-32 rounded-full bg-gradient-to-br ${getStreakColor(currentStreak)} flex items-center justify-center shadow-xl`}>
                    <div className="absolute inset-2 bg-white rounded-full flex flex-col items-center justify-center">
                        <Flame className={`w-12 h-12 mb-1 ${currentStreak >= 7 ? 'text-orange-500 animate-pulse' : 'text-orange-400'
                            }`} />
                        <span className="text-3xl font-bold text-gray-900">{currentStreak}</span>
                        <span className="text-xs text-gray-600">day{currentStreak !== 1 ? 's' : ''}</span>
                    </div>

                    {/* Animated ring for long streaks */}
                    {currentStreak >= 7 && (
                        <div className="absolute inset-0 rounded-full border-4 border-orange-400 animate-ping opacity-75"></div>
                    )}
                </div>
            </div>

            {/* Weekly Activity Calendar */}
            <div className="mb-6">
                <p className="text-sm font-semibold text-gray-700 mb-3">This Week</p>
                <div className="grid grid-cols-7 gap-2">
                    {weeklyActivity.map((active, index) => (
                        <div key={index} className="flex flex-col items-center">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-1 transition-all ${active
                                    ? 'bg-gradient-to-br from-green-400 to-green-600 text-white shadow-lg'
                                    : 'bg-gray-100 text-gray-400'
                                }`}>
                                {active ? (
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                ) : (
                                    <Calendar className="w-5 h-5" />
                                )}
                            </div>
                            <span className="text-xs text-gray-600">{getDayName(index)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
                    <div className="flex items-center gap-2 mb-1">
                        <Target className="w-4 h-4 text-orange-600" />
                        <span className="text-sm font-medium text-orange-900">Current</span>
                    </div>
                    <p className="text-2xl font-bold text-orange-600">{currentStreak}</p>
                    <p className="text-xs text-orange-700">days</p>
                </div>

                <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                    <div className="flex items-center gap-2 mb-1">
                        <Flame className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">Best</span>
                    </div>
                    <p className="text-2xl font-bold text-purple-600">{longestStreak}</p>
                    <p className="text-xs text-purple-700">days</p>
                </div>
            </div>

            {/* Motivation Message */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900 text-center">
                    {currentStreak === 0 && "Start your learning streak today! 🚀"}
                    {currentStreak > 0 && currentStreak < 7 && "Keep it up! You're building momentum! 💪"}
                    {currentStreak >= 7 && currentStreak < 30 && "Amazing! You're on fire! 🔥"}
                    {currentStreak >= 30 && "Legendary streak! You're unstoppable! ⭐"}
                </p>
            </div>

            {!streakActive && currentStreak > 0 && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                    <p className="text-sm text-red-900 text-center">
                        ⚠️ Your streak is at risk! Log in today to keep it alive!
                    </p>
                </div>
            )}
        </div>
    );
}
