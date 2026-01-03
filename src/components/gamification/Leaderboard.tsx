import { Trophy, Medal, TrendingUp, TrendingDown } from 'lucide-react';

interface LeaderboardEntry {
    _id: string;
    student: {
        fullName: string;
        avatar?: string;
    };
    totalPoints: number;
    level: number;
    rank: number;
    previousRank?: number;
}

interface LeaderboardProps {
    entries: LeaderboardEntry[];
    currentStudentId?: string;
    timeframe?: 'weekly' | 'monthly' | 'allTime';
}

export default function Leaderboard({ entries, currentStudentId, timeframe = 'allTime' }: LeaderboardProps) {
    const getRankIcon = (rank: number) => {
        if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500 fill-yellow-500" />;
        if (rank === 2) return <Medal className="w-6 h-6 text-gray-400 fill-gray-400" />;
        if (rank === 3) return <Medal className="w-6 h-6 text-amber-600 fill-amber-600" />;
        return null;
    };

    const getRankBadge = (rank: number) => {
        if (rank === 1) return 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white';
        if (rank === 2) return 'bg-gradient-to-br from-gray-300 to-gray-500 text-white';
        if (rank === 3) return 'bg-gradient-to-br from-amber-400 to-amber-600 text-white';
        return 'bg-gray-100 text-gray-700';
    };

    const getRankChange = (entry: LeaderboardEntry) => {
        if (!entry.previousRank) return null;
        const change = entry.previousRank - entry.rank;

        if (change > 0) {
            return (
                <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                    <TrendingUp className="w-4 h-4" />
                    +{change}
                </span>
            );
        } else if (change < 0) {
            return (
                <span className="flex items-center gap-1 text-red-600 text-sm font-medium">
                    <TrendingDown className="w-4 h-4" />
                    {change}
                </span>
            );
        }

        return <span className="text-gray-500 text-sm">—</span>;
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold mb-1">Leaderboard</h2>
                        <p className="text-blue-100">
                            {timeframe === 'weekly' ? 'This Week' : timeframe === 'monthly' ? 'This Month' : 'All Time'}
                        </p>
                    </div>
                    <Trophy className="w-12 h-12 opacity-50" />
                </div>
            </div>

            {/* Top 3 Podium */}
            {entries.length >= 3 && (
                <div className="p-6 bg-gradient-to-b from-gray-50 to-white">
                    <div className="flex items-end justify-center gap-4">
                        {/* 2nd Place */}
                        <div className="flex flex-col items-center flex-1">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center mb-2 border-4 border-white shadow-lg">
                                <span className="text-2xl">
                                    {entries[1].student.avatar || entries[1].student.fullName.charAt(0)}
                                </span>
                            </div>
                            <p className="font-semibold text-gray-900 text-center text-sm mb-1">
                                {entries[1].student.fullName}
                            </p>
                            <div className="w-full h-24 bg-gradient-to-br from-gray-300 to-gray-500 rounded-t-lg flex items-center justify-center text-white font-bold text-xl">
                                2
                            </div>
                            <p className="text-sm text-gray-600 mt-2">{entries[1].totalPoints.toLocaleString()} pts</p>
                        </div>

                        {/* 1st Place */}
                        <div className="flex flex-col items-center flex-1 -mt-4">
                            <Trophy className="w-8 h-8 text-yellow-500 fill-yellow-500 mb-2" />
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center mb-2 border-4 border-white shadow-xl animate-pulse">
                                <span className="text-3xl">
                                    {entries[0].student.avatar || entries[0].student.fullName.charAt(0)}
                                </span>
                            </div>
                            <p className="font-bold text-gray-900 text-center mb-1">
                                {entries[0].student.fullName}
                            </p>
                            <div className="w-full h-32 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-t-lg flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                                1
                            </div>
                            <p className="text-sm font-bold text-yellow-600 mt-2">
                                {entries[0].totalPoints.toLocaleString()} pts
                            </p>
                        </div>

                        {/* 3rd Place */}
                        <div className="flex flex-col items-center flex-1">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mb-2 border-4 border-white shadow-lg">
                                <span className="text-2xl">
                                    {entries[2].student.avatar || entries[2].student.fullName.charAt(0)}
                                </span>
                            </div>
                            <p className="font-semibold text-gray-900 text-center text-sm mb-1">
                                {entries[2].student.fullName}
                            </p>
                            <div className="w-full h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-t-lg flex items-center justify-center text-white font-bold text-xl">
                                3
                            </div>
                            <p className="text-sm text-gray-600 mt-2">{entries[2].totalPoints.toLocaleString()} pts</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Full List */}
            <div className="divide-y divide-gray-200">
                {entries.map((entry, index) => {
                    const isCurrentStudent = entry._id === currentStudentId;
                    const isTopThree = index < 3;

                    return (
                        <div
                            key={entry._id}
                            className={`p-4 flex items-center gap-4 transition-colors ${isCurrentStudent
                                ? 'bg-blue-50 border-l-4 border-blue-500'
                                : 'hover:bg-gray-50'
                                } ${isTopThree ? 'hidden' : ''}`}
                        >
                            {/* Rank */}
                            <div className={`w-12 h-12 rounded-full ${getRankBadge(entry.rank)} flex items-center justify-center font-bold flex-shrink-0`}>
                                {getRankIcon(entry.rank) || entry.rank}
                            </div>

                            {/* Avatar */}
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                                {entry.student.avatar || entry.student.fullName.charAt(0)}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <p className={`font-semibold ${isCurrentStudent ? 'text-blue-900' : 'text-gray-900'} truncate`}>
                                        {entry.student.fullName}
                                        {isCurrentStudent && (
                                            <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-1 rounded-full">
                                                You
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <p className="text-sm text-gray-600">Level {entry.level}</p>
                            </div>

                            {/* Rank Change */}
                            <div className="flex-shrink-0 w-16 text-right">
                                {getRankChange(entry)}
                            </div>

                            {/* Points */}
                            <div className="text-right flex-shrink-0">
                                <p className="font-bold text-gray-900">{entry.totalPoints.toLocaleString()}</p>
                                <p className="text-xs text-gray-600">points</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {entries.length === 0 && (
                <div className="p-12 text-center">
                    <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No entries yet. Be the first!</p>
                </div>
            )}
        </div>
    );
}
