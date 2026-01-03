import { TrendingUp, Zap } from 'lucide-react';

interface PointsDisplayProps {
    totalPoints: number;
    level: number;
    pointsToNextLevel: number;
    levelName: string;
    variant?: 'compact' | 'detailed';
}

export default function PointsDisplay({
    totalPoints,
    level,
    pointsToNextLevel,
    levelName,
    variant = 'detailed'
}: PointsDisplayProps) {
    const getLevelColor = (lvl: number) => {
        if (lvl >= 20) return 'from-yellow-500 to-orange-500';
        if (lvl >= 10) return 'from-purple-500 to-pink-500';
        if (lvl >= 5) return 'from-blue-500 to-cyan-500';
        return 'from-green-500 to-emerald-500';
    };

    const getLevelTitle = (lvl: number) => {
        if (lvl >= 20) return 'Master';
        if (lvl >= 15) return 'Expert';
        if (lvl >= 10) return 'Advanced';
        if (lvl >= 5) return 'Intermediate';
        return 'Beginner';
    };

    const currentLevelPoints = level * 500; // Simple calculation
    const nextLevelPoints = (level + 1) * 500;
    const progressInLevel = totalPoints - currentLevelPoints;
    const progressPercentage = (progressInLevel / 500) * 100;

    if (variant === 'compact') {
        return (
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white rounded-full border-2 border-gray-200 shadow-sm">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getLevelColor(level)} flex items-center justify-center text-white font-bold shadow-lg`}>
                    {level}
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-gray-900">{totalPoints.toLocaleString()}</span>
                        <span className="text-sm text-gray-600">pts</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-blue-200">
            {/* Level Badge */}
            <div className="flex items-center gap-4 mb-4">
                <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${getLevelColor(level)} flex items-center justify-center border-4 border-white shadow-xl`}>
                    <span className="text-3xl font-bold text-white">{level}</span>
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-gray-900">{levelName}</h3>
                    <p className="text-gray-600">{getLevelTitle(level)}</p>
                </div>
            </div>

            {/* Points Display */}
            <div className="bg-white rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-semibold text-gray-700">Total Points</span>
                    </div>
                    <span className="text-2xl font-bold text-blue-600">{totalPoints.toLocaleString()}</span>
                </div>
            </div>

            {/* Progress to Next Level */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Progress to Level {level + 1}
                    </span>
                    <span className="text-sm text-gray-600">
                        {progressInLevel} / {500} pts
                    </span>
                </div>

                {/* Progress Bar */}
                <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        className={`absolute inset-y-0 left-0 bg-gradient-to-r ${getLevelColor(level + 1)} transition-all duration-500`}
                        style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                    >
                        <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
                    </div>
                </div>

                <p className="text-xs text-gray-500 mt-1 text-center">
                    {pointsToNextLevel} points to next level
                </p>
            </div>
        </div>
    );
}
