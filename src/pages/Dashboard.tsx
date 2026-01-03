import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    BookOpen, Trophy, Search, Award,
    Play, Calendar
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { client } from '../lib/sanity';

interface Enrollment {
    _id: string;
    course: {
        _id: string;
        title: string;
        slug: { current: string };
        thumbnail?: any;
    };
    progress: number;
    lastAccessed: string;
    completedLessons: string[];
    totalLessons: number;
}

export default function Dashboard() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [recentAchievements, setRecentAchievements] = useState<any[]>([]);

    useEffect(() => {
        document.title = 'Dashboard | VRARED LMS';
        if (isAuthenticated && currentUser) {
            fetchDashboardData();
        }
    }, [isAuthenticated, currentUser]);

    const fetchDashboardData = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            const data = await client.fetch(`{
                "enrollments": *[_type == "enrollment" && student._ref == $studentId && status != "dropped"] | order(lastAccessed desc)[0...3] {
                    _id,
                    course->{
                        _id,
                        title,
                        slug,
                        thumbnail
                    },
                    progress,
                    lastAccessed,
                    completedLessons,
                    totalLessons
                },
                "recentAchievements": *[_type == "studentAchievement" && student._ref == $studentId] | order(unlockedAt desc)[0...2] {
                    achievement->{
                        title,
                        description,
                        icon
                    },
                    unlockedAt
                }
            }`, { studentId: currentUser._id });

            setEnrollments(data.enrollments || []);
            setRecentAchievements(data.recentAchievements || []);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (authLoading || isLoading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[50vh]">
                <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        window.location.href = '/lms/login';
        return null;
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-8 text-white relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="font-serif text-3xl font-bold mb-2">Welcome back, {currentUser.fullName}!</h1>
                    <p className="text-navy-100 mb-6 max-w-lg">
                        Ready to continue your real estate journey?
                        You have {enrollments.length} active courses in progress.
                    </p>
                    <Link
                        to={enrollments.length > 0 ? `/courses/${enrollments[0].course._id}/learn` : "/courses"}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 rounded-lg font-bold hover:bg-gold-400 transition-colors"
                    >
                        <Play className="w-5 h-5" />
                        {enrollments.length > 0 ? "Continue Learning" : "Browse Courses"}
                    </Link>
                </div>
                {/* Decorative background pattern */}
                <div className="absolute top-0 right-0 w-64 h-full opacity-10 pointer-events-none">
                    <BookOpen className="w-full h-full" />
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Continue Learning */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-navy-900 dark:text-white">Continue Learning</h2>
                            {enrollments.length > 0 && (
                                <Link to="/my-courses" className="text-sm text-gold-600 hover:text-gold-700 font-semibold">
                                    View All →
                                </Link>
                            )}
                        </div>

                        {enrollments.length === 0 ? (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-100 dark:border-gray-700 text-center">
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <BookOpen className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="font-bold text-navy-900 dark:text-white mb-2">No Courses Yet</h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
                                    Browse our catalog to find the perfect course for your career.
                                </p>
                                <Link
                                    to="/courses"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 dark:bg-navy-800 text-white rounded-lg hover:bg-navy-800 transition-colors text-sm font-semibold"
                                >
                                    <Search className="w-4 h-4" />
                                    Browse Courses
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {enrollments.map((enrol) => (
                                    <div key={enrol._id} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:shadow-md transition-shadow">
                                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0 bg-cover bg-center"
                                            style={{ backgroundImage: enrol.course.thumbnail ? `url(${enrol.course.thumbnail})` : 'none' }}>
                                            {!enrol.course.thumbnail && <BookOpen className="w-8 h-8 text-gray-400 m-auto mt-4" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-navy-900 dark:text-white truncate">{enrol.course.title}</h4>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                                <span>{enrol.progress}% complete</span>
                                                <span>•</span>
                                                <span>{enrol.completedLessons.length}/{enrol.totalLessons} lessons</span>
                                            </div>
                                            <div className="mt-2 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-green-500 rounded-full"
                                                    style={{ width: `${enrol.progress}%` }}
                                                />
                                            </div>
                                        </div>
                                        <Link
                                            to={`/courses/${enrol.course._id}/learn`}
                                            className="p-2 text-navy-900 hover:bg-gray-100 rounded-lg dark:text-white dark:hover:bg-gray-700"
                                        >
                                            <Play className="w-5 h-5" />
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-8">
                    {/* Stats/Achievements Summary */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                        <h3 className="font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-gold-500" />
                            Your Achievements
                        </h3>
                        {recentAchievements.length > 0 ? (
                            <div className="space-y-4">
                                {recentAchievements.map((ach, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600">
                                            <Award className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm text-navy-900 dark:text-white">{ach.achievement.title}</p>
                                            <p className="text-xs text-gray-500">{new Date(ach.unlockedAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No achievements yet. Keep learning!</p>
                        )}
                        <Link to="/achievements" className="block mt-4 text-center text-sm text-blue-600 font-semibold">View All</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
