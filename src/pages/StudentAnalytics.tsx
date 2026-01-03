import { useState, useEffect } from 'react';
import {
    BookOpen,
    Award,
    Target,
    Clock,
    CheckCircle,
    Zap
} from 'lucide-react';
import { client } from '../lib/sanity';
import { useAuth } from '../contexts/AuthContext';
import StatsCard from '../components/analytics/StatsCard';
import ProgressChart from '../components/analytics/ProgressChart';
import ActivityHeatmap from '../components/analytics/ActivityHeatmap';
import PointsDisplay from '../components/gamification/PointsDisplay';

export default function StudentAnalytics() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [analytics, setAnalytics] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated && currentUser) {
            fetchAnalytics();
        }
    }, [isAuthenticated, currentUser]);

    const fetchAnalytics = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            // Fetch real analytics data from Sanity
            const data = await client.fetch(`{
                "overview": {
                    "totalCourses": count(*[_type == "enrollment" && student._ref == $studentId]),
                    "completedCourses": count(*[_type == "enrollment" && student._ref == $studentId && status == "completed"]),
                    "inProgressCourses": count(*[_type == "enrollment" && student._ref == $studentId && status == "active"]),
                    "totalPoints": *[_type == "lmsStudent" && _id == $studentId][0].totalPoints,
                    "level": *[_type == "lmsStudent" && _id == $studentId][0].level,
                    "averageScore": avg(*[_type == "quizAttempt" && student._ref == $studentId].score),
                    "totalLessons": sum(*[_type == "enrollment" && student._ref == $studentId].totalLessons),
                    "completedLessons": sum(*[_type == "enrollment" && student._ref == $studentId]{
                        "completed": count(completedLessons)
                    }.completed),
                    "studyTime": round(sum(*[_type == "userActivity" && user._ref == $studentId && action == "lesson_viewed"].metadata.duration) / 3600)
                },
                "courseProgress": *[_type == "enrollment" && student._ref == $studentId] | order(lastAccessed desc){
                    "courseTitle": course->title,
                    "completedLessons": count(completedLessons),
                    totalLessons,
                    "percentage": (count(completedLessons) / totalLessons) * 100,
                    lastAccessed
                },
                "recentActivity": *[_type == "userActivity" && user._ref == $studentId] | order(timestamp desc)[0...84]{
                    "date": timestamp,
                    action
                },
                "upcomingDeadlines": *[_type == "assignment" && 
                    ^._id in *[_type == "enrollment" && student._ref == $studentId].course->assignments[]._ref
                    && dueDate > now()] | order(dueDate asc)[0...5]{
                    title,
                    dueDate,
                    "course": ^.course->title,
                    "type": "assignment"
                } + *[_type == "lesson" && quiz != null &&
                    ^._id in *[_type == "enrollment" && student._ref == $studentId].course->lessons[]._ref
                ] | order(quiz.dueDate asc)[0...5]{
                    "title": quiz.title,
                    "dueDate": quiz.dueDate,
                    "course": ^.course->title,
                    "type": "quiz"
                },
                "achievements": {
                    "total": count(*[_type == "achievement"]),
                    "unlocked": count(*[_type == "studentAchievement" && student._ref == $studentId]),
                    "recent": *[_type == "studentAchievement" && student._ref == $studentId] | order(unlockedAt desc)[0...2]{
                        "name": achievement->title,
                        unlockedAt
                    }
                }
            }`, { studentId: currentUser._id });

            // Transform activity data for heatmap
            const activityData = transformActivityData(data.recentActivity);

            setAnalytics({
                ...data,
                recentActivity: activityData
            });
        } catch (error) {
            console.error('Error fetching analytics:', error);
            // Fallback to empty state on error
            setAnalytics({
                overview: {
                    totalCourses: 0,
                    completedCourses: 0,
                    inProgressCourses: 0,
                    totalLessons: 0,
                    completedLessons: 0,
                    averageScore: 0,
                    totalPoints: currentUser?.totalPoints || 0,
                    level: currentUser?.level || 1,
                    studyTime: 0
                },
                courseProgress: [],
                recentActivity: [],
                upcomingDeadlines: [],
                achievements: { total: 0, unlocked: 0, recent: [] }
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Transform activity data for heatmap
    const transformActivityData = (activities: any[]) => {
        const activityMap = new Map();

        activities.forEach(activity => {
            const date = new Date(activity.date).toISOString().split('T')[0];
            activityMap.set(date, (activityMap.get(date) || 0) + 1);
        });

        const data = [];
        const today = new Date();
        for (let i = 0; i < 84; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            data.push({
                date: dateStr,
                count: activityMap.get(dateStr) || 0
            });
        }

        return data.reverse();
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        window.location.href = '/lms/login';
        return null;
    }

    if (!analytics) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <p className="text-gray-600 dark:text-gray-400">No data available</p>
            </div>
        );
    }

    const completionRate = analytics.overview.totalLessons > 0
        ? (analytics.overview.completedLessons / analytics.overview.totalLessons) * 100
        : 0;

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900 pb-12">
            <div className="container mx-auto px-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">My Progress</h1>
                    <p className="text-gray-600 dark:text-gray-400">Track your learning journey and achievements</p>
                </div>

                {/* Stats Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatsCard
                        title="Courses Enrolled"
                        value={analytics.overview.totalCourses}
                        subtitle={`${analytics.overview.completedCourses} completed`}
                        icon={BookOpen}
                        color="blue"
                        trend={{ value: 25, isPositive: true }}
                    />

                    <StatsCard
                        title="Overall Progress"
                        value={`${completionRate.toFixed(0)}%`}
                        subtitle={`${analytics.overview.completedLessons}/${analytics.overview.totalLessons} lessons`}
                        icon={Target}
                        color="green"
                        trend={{ value: 15, isPositive: true }}
                    />

                    <StatsCard
                        title="Average Score"
                        value={`${Math.round(analytics.overview.averageScore || 0)}%`}
                        subtitle="Across all assessments"
                        icon={Award}
                        color="purple"
                        trend={{ value: 8, isPositive: true }}
                    />

                    <StatsCard
                        title="Study Time"
                        value={`${analytics.overview.studyTime}h`}
                        subtitle="This month"
                        icon={Clock}
                        color="orange"
                        trend={{ value: 12, isPositive: true }}
                    />
                </div>

                {/* Main Content Grid */}
                <div className="grid lg:grid-cols-3 gap-6 mb-8">
                    {/* Progress Chart */}
                    <div className="lg:col-span-2">
                        <ProgressChart
                            courseProgress={analytics.courseProgress}
                            variant="bar"
                        />
                    </div>

                    {/* Points & Level */}
                    <div>
                        <PointsDisplay
                            totalPoints={analytics.overview.totalPoints}
                            level={analytics.overview.level}
                            pointsToNextLevel={((analytics.overview.level + 1) * 500) - analytics.overview.totalPoints}
                            levelName={`Level ${analytics.overview.level} Learner`}
                            variant="detailed"
                        />
                    </div>
                </div>

                {/* Activity Heatmap */}
                <div className="mb-8">
                    <ActivityHeatmap
                        activityData={analytics.recentActivity}
                        weeks={12}
                    />
                </div>

                {/* Bottom Grid */}
                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Recent Achievements */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Award className="w-6 h-6 text-yellow-600" />
                                Recent Achievements
                            </h3>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                {analytics.achievements.unlocked}/{analytics.achievements.total} unlocked
                            </span>
                        </div>

                        <div className="space-y-4">
                            {analytics.achievements.recent.length > 0 ? (
                                analytics.achievements.recent.map((achievement: any, index: number) => (
                                    <div key={index} className="flex items-center gap-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                                            <Award className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-900 dark:text-white">{achievement.name}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                {new Date(achievement.unlockedAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <Zap className="w-5 h-5 text-yellow-600" />
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                                    No achievements unlocked yet. Keep learning!
                                </p>
                            )}
                        </div>

                        <button className="w-full mt-4 py-3 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-900 dark:text-yellow-200 rounded-lg font-semibold hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors">
                            View All Achievements
                        </button>
                    </div>

                    {/* Upcoming Deadlines */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                            <CheckCircle className="w-6 h-6 text-blue-600" />
                            Upcoming Deadlines
                        </h3>

                        <div className="space-y-4">
                            {analytics.upcomingDeadlines && analytics.upcomingDeadlines.length > 0 ? (
                                analytics.upcomingDeadlines.map((deadline: any, index: number) => (
                                    <div key={index} className="flex items-start gap-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                        <div className={`p-2 rounded-lg ${deadline.type === 'quiz' ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-orange-100 dark:bg-orange-900/30'
                                            }`}>
                                            {deadline.type === 'quiz' ? (
                                                <Target className="w-5 h-5 text-purple-600" />
                                            ) : (
                                                <BookOpen className="w-5 h-5 text-orange-600" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-900 dark:text-white">{deadline.title}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{deadline.course}</p>
                                            <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                                                Due {new Date(deadline.dueDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8">
                                    <CheckCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                                    <p className="text-gray-600 dark:text-gray-400">No upcoming deadlines</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
