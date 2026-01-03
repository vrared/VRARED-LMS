import { Activity } from 'lucide-react';

interface ActivityHeatmapProps {
    activityData: {
        date: string;
        count: number;
    }[];
    weeks?: number;
}

export default function ActivityHeatmap({ activityData, weeks = 12 }: ActivityHeatmapProps) {
    // Generate last N weeks of dates
    const generateWeeks = () => {
        const result: Date[][] = [];
        const today = new Date();

        for (let week = weeks - 1; week >= 0; week--) {
            const weekDates: Date[] = [];
            for (let day = 6; day >= 0; day--) {
                const date = new Date(today);
                date.setDate(date.getDate() - (week * 7 + day));
                weekDates.unshift(date);
            }
            result.push(weekDates);
        }

        return result;
    };

    const weeksData = generateWeeks();

    const getActivityLevel = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        const activity = activityData.find(a => a.date === dateStr);
        const count = activity?.count || 0;

        if (count === 0) return 'bg-gray-100';
        if (count <= 2) return 'bg-green-200';
        if (count <= 5) return 'bg-green-400';
        if (count <= 10) return 'bg-green-600';
        return 'bg-green-800';
    };

    const getActivityCount = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        const activity = activityData.find(a => a.date === dateStr);
        return activity?.count || 0;
    };

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Activity className="w-6 h-6 text-green-600" />
                    Activity Overview
                </h3>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-600">Less</span>
                    <div className="flex gap-1">
                        <div className="w-4 h-4 bg-gray-100 rounded"></div>
                        <div className="w-4 h-4 bg-green-200 rounded"></div>
                        <div className="w-4 h-4 bg-green-400 rounded"></div>
                        <div className="w-4 h-4 bg-green-600 rounded"></div>
                        <div className="w-4 h-4 bg-green-800 rounded"></div>
                    </div>
                    <span className="text-gray-600">More</span>
                </div>
            </div>

            <div className="overflow-x-auto">
                <div className="inline-flex gap-1">
                    {/* Day labels */}
                    <div className="flex flex-col gap-1 mr-2">
                        <div className="h-4"></div>
                        {dayNames.map((day, index) => (
                            index % 2 === 1 ? (
                                <div key={day} className="h-4 text-xs text-gray-600 flex items-center">
                                    {day}
                                </div>
                            ) : (
                                <div key={day} className="h-4"></div>
                            )
                        ))}
                    </div>

                    {/* Heatmap grid */}
                    {weeksData.map((week, weekIndex) => {
                        const firstDate = week[0];
                        const showMonth = firstDate.getDate() <= 7;

                        return (
                            <div key={weekIndex} className="flex flex-col gap-1">
                                {/* Month label */}
                                <div className="h-4 text-xs text-gray-600 font-medium">
                                    {showMonth ? monthNames[firstDate.getMonth()] : ''}
                                </div>

                                {/* Day squares */}
                                {week.map((date, dayIndex) => {
                                    const count = getActivityCount(date);
                                    const isFuture = date > new Date();

                                    return (
                                        <div
                                            key={dayIndex}
                                            className={`w-4 h-4 rounded group relative cursor-pointer transition-transform hover:scale-125 ${isFuture
                                                    ? 'bg-gray-50 border border-gray-200'
                                                    : getActivityLevel(date)
                                                }`}
                                            title={`${date.toLocaleDateString()}: ${count} activities`}
                                        >
                                            {/* Tooltip */}
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10 transition-opacity">
                                                <div className="font-semibold">{date.toLocaleDateString()}</div>
                                                <div>{count} {count === 1 ? 'activity' : 'activities'}</div>
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-4 text-sm text-gray-600">
                <p>
                    Total activities in the last {weeks} weeks: <strong className="text-gray-900">
                        {activityData.reduce((sum, a) => sum + a.count, 0)}
                    </strong>
                </p>
            </div>
        </div>
    );
}
