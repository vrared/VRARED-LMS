import { TrendingUp, Award, BookOpen, Clock } from 'lucide-react';

interface ProgressChartProps {
    courseProgress: {
        courseTitle: string;
        completedLessons: number;
        totalLessons: number;
        percentage: number;
        lastAccessed?: string;
    }[];
    variant?: 'bar' | 'compact';
}

export default function ProgressChart({ courseProgress, variant = 'bar' }: ProgressChartProps) {
    const getProgressColor = (percentage: number) => {
        if (percentage >= 80) return 'bg-green-500';
        if (percentage >= 50) return 'bg-blue-500';
        if (percentage >= 20) return 'bg-yellow-500';
        return 'bg-gray-400';
    };

    if (variant === 'compact') {
        return (
            <div className="space-y-3">
                {courseProgress.map((course, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-gray-900 truncate">
                                    {course.courseTitle}
                                </span>
                                <span className="text-sm font-bold text-gray-700 ml-2">
                                    {course.percentage}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(course.percentage)}`}
                                    style={{ width: `${course.percentage}%` }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-blue-600" />
                Course Progress
            </h3>

            <div className="space-y-6">
                {courseProgress.map((course, index) => (
                    <div key={index} className="group">
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-900 mb-1">{course.courseTitle}</h4>
                                <p className="text-sm text-gray-600">
                                    {course.completedLessons} of {course.totalLessons} lessons completed
                                </p>
                            </div>
                            <div className="text-right ml-4">
                                <div className="text-2xl font-bold text-blue-600">{course.percentage}%</div>
                                {course.lastAccessed && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Last: {new Date(course.lastAccessed).toLocaleDateString()}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="relative">
                            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                                <div
                                    className={`h-4 rounded-full transition-all duration-500 ${getProgressColor(course.percentage)} relative overflow-hidden`}
                                    style={{ width: `${course.percentage}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
                                </div>
                            </div>

                            {/* Milestone markers */}
                            <div className="absolute top-0 left-1/4 w-px h-6 bg-gray-300 -mt-1"></div>
                            <div className="absolute top-0 left-1/2 w-px h-6 bg-gray-300 -mt-1"></div>
                            <div className="absolute top-0 left-3/4 w-px h-6 bg-gray-300 -mt-1"></div>
                        </div>

                        {/* Status Badge */}
                        <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                {course.percentage === 100 ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                        <Award className="w-3 h-3" />
                                        Completed
                                    </span>
                                ) : course.percentage >= 50 ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                        <TrendingUp className="w-3 h-3" />
                                        In Progress
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                                        <Clock className="w-3 h-3" />
                                        Just Started
                                    </span>
                                )}
                            </div>

                            {course.percentage > 0 && course.percentage < 100 && (
                                <span className="text-xs text-gray-600">
                                    {course.totalLessons - course.completedLessons} lessons remaining
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {courseProgress.length === 0 && (
                <div className="text-center py-8">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No courses enrolled yet</p>
                </div>
            )}
        </div>
    );
}
