import { Award, Lock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AchievementBadgeProps {
    achievement: {
        _id: string;
        name: string;
        description: string;
        icon?: { asset: { url: string } };
        points: number;
        rarity: 'common' | 'rare' | 'epic' | 'legendary';
    };
    isUnlocked: boolean;
    unlockedAt?: string;
    size?: 'sm' | 'md' | 'lg';
}

export default function AchievementBadge({
    achievement,
    isUnlocked,
    unlockedAt,
    size = 'md'
}: AchievementBadgeProps) {
    const sizeClasses = {
        sm: 'w-20 h-20',
        md: 'w-32 h-32',
        lg: 'w-40 h-40'
    };

    const rarityColors = {
        common: 'from-gray-400 to-gray-600',
        rare: 'from-blue-400 to-blue-600',
        epic: 'from-purple-400 to-purple-600',
        legendary: 'from-yellow-400 to-yellow-600'
    };

    const rarityBorders = {
        common: 'border-gray-400',
        rare: 'border-blue-400',
        epic: 'border-purple-400',
        legendary: 'border-yellow-400'
    };

    const rarityGlow = {
        common: '',
        rare: 'shadow-lg shadow-blue-500/50',
        epic: 'shadow-xl shadow-purple-500/50',
        legendary: 'shadow-2xl shadow-yellow-500/50 animate-pulse'
    };

    return (
        <div className={`group relative p-4 rounded-xl border-2 transition-all ${isUnlocked
                ? `bg-white ${rarityBorders[achievement.rarity]} hover:scale-105 ${rarityGlow[achievement.rarity]}`
                : 'bg-gray-100 border-gray-300 opacity-60'
            }`}>
            {/* Badge Icon */}
            <div className="flex justify-center mb-3">
                <div className={`${sizeClasses[size]} rounded-full bg-gradient-to-br ${isUnlocked ? rarityColors[achievement.rarity] : 'from-gray-300 to-gray-400'
                    } flex items-center justify-center border-4 border-white shadow-lg relative`}>
                    {isUnlocked ? (
                        achievement.icon ? (
                            <img
                                src={achievement.icon.asset.url}
                                alt={achievement.name}
                                className="w-2/3 h-2/3 object-contain"
                            />
                        ) : (
                            <Award className="w-2/3 h-2/3 text-white" />
                        )
                    ) : (
                        <Lock className="w-2/3 h-2/3 text-gray-500" />
                    )}

                    {/* Rarity Badge */}
                    {isUnlocked && (
                        <div className="absolute -top-2 -right-2 px-2 py-1 bg-white rounded-full border-2 border-current shadow-md">
                            <span className={`text-xs font-bold uppercase bg-gradient-to-r ${rarityColors[achievement.rarity]} bg-clip-text text-transparent`}>
                                {achievement.rarity}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Badge Info */}
            <div className="text-center">
                <h3 className={`font-bold mb-1 ${size === 'lg' ? 'text-xl' : size === 'md' ? 'text-lg' : 'text-base'
                    } ${isUnlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                    {achievement.name}
                </h3>

                <p className={`text-sm mb-2 ${isUnlocked ? 'text-gray-600' : 'text-gray-400'}`}>
                    {achievement.description}
                </p>

                {/* Points */}
                <div className="flex items-center justify-center gap-2 mb-2">
                    <div className={`px-3 py-1 rounded-full ${isUnlocked
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-200 text-gray-500'
                        } font-semibold text-sm`}>
                        {achievement.points} pts
                    </div>
                </div>

                {/* Unlock Date */}
                {isUnlocked && unlockedAt && (
                    <p className="text-xs text-gray-500">
                        Unlocked {formatDistanceToNow(new Date(unlockedAt), { addSuffix: true })}
                    </p>
                )}

                {!isUnlocked && (
                    <p className="text-xs text-gray-500 italic">
                        🔒 Not yet unlocked
                    </p>
                )}
            </div>

            {/* Unlock Animation */}
            {isUnlocked && (
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-30 group-hover:animate-shimmer"></div>
                </div>
            )}
        </div>
    );
}
