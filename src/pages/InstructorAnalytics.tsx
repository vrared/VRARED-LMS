import { useState, useEffect } from 'react';
import {
    Users,
    TrendingUp,
    CheckCircle,
    Clock,
    Award,
    MessageSquare,
    Target,
    Calendar
} from 'lucide-react';
import { client } from '../lib/sanity';
import StatsCard from '../components/analytics/StatsCard';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

export default function InstructorAnalytics() {
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const [analytics, setAnalytics] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCourse, setSelectedCourse] = useState<string>('all');
    const [timeframe, setTimeframe] = useState<'week' | 'month' | 'all'>('month');

    useEffect(() => {
        // Only fetch if authenticated
        if (!authLoading && isAuthenticated) {
            fetchAnalytics();
        }
    }, [selectedCourse, timeframe, authLoading, isAuthenticated]);

    const fetchAnalytics = async () => {
        setIsLoading(true);
        try {
            // 1. Fetch courses
            const courses = await client.fetch(`*[_type == "course"]{
                _id,
                title,
                "studentCount": count(*[_type == "enrollment" && course._ref == ^._id]),
                "avgProgress": avg(*[_type == "enrollment" && course._ref == ^._id].progress),
                "completedCount": count(*[_type == "enrollment" && course._ref == ^._id && status == "completed"]),
                "avgScore": avg(*[_type == "enrollment" && course._ref == ^._id].finalGrade),
                _updatedAt
            }`);

            // 2. Fetch all enrollments for detailed analysis
            const enrollmentsQuery = selectedCourse === 'all'
                ? `*[_type == "enrollment"]{
                    progress,
                    finalGrade,
                    status,
                    lastAccessed,
                    "studentName": student->fullName,
                    "studentId": student->_id,
                    "courseTitle": course->title,
                    enrolledAt
                  }`
                : `*[_type == "enrollment" && course._ref == $courseId]{
                    progress,
                    finalGrade,
                    status,
                    lastAccessed,
                    "studentName": student->fullName,
                    "studentId": student->_id,
                    "courseTitle": course->title,
                    enrolledAt
                  }`;

            const enrollments = await client.fetch(enrollmentsQuery, selectedCourse === 'all' ? {} : { courseId: selectedCourse });

            // Calculate Aggregates
            const totalStudents = courses.reduce((acc: number, c: any) => acc + (c.studentCount || 0), 0);
            const totalEnrollments = enrollments.length;
            const avgProgress = enrollments.length > 0 ? enrollments.reduce((acc: number, e: any) => acc + (e.progress || 0), 0) / enrollments.length : 0;
            const totalCompleted = enrollments.filter((e: any) => e.status === 'completed').length;
            const completionRate = totalEnrollments > 0 ? Math.round((totalCompleted / totalEnrollments) * 100) : 0;
            const avgScore = enrollments.length > 0 ? enrollments.reduce((acc: number, e: any) => acc + (e.finalGrade || 0), 0) / enrollments.length : 0;

            // Mock discussion count for now as we don't have a direct query for it in this context easily without a separate query
            // But we can just use a placeholder or minimal query
            const discussionsCount = await client.fetch(`count(*[_type == "discussion"])`);

            // Top Performers logic
            // Group by student if 'all' courses, or just list enrollments
            // For simplicity, we'll list top enrollments (student-course pairs)
            const topPerformers = enrollments
                .slice()
                .sort((a: any, b: any) => (b.finalGrade || b.progress || 0) - (a.finalGrade || a.progress || 0))
                .slice(0, 5)
                .map((e: any) => ({
                    name: e.studentName || 'Unknown Student',
                    score: e.finalGrade || 0,
                    progress: e.progress || 0,
                    courses: 1 // Simplified
                }));

            // Struggling Students logic (low progress, inactive)
            const strugglingStudents = enrollments
                .filter((e: any) => (e.progress < 50 && e.status !== 'completed') || (e.lastAccessed && (new Date().getTime() - new Date(e.lastAccessed).getTime()) > 7 * 24 * 60 * 60 * 1000))
                .slice(0, 5)
                .map((e: any) => ({
                    name: e.studentName || 'Unknown Student',
                    score: e.finalGrade || 0,
                    progress: e.progress || 0,
                    lastActive: e.lastAccessed ? formatDistanceToNow(new Date(e.lastAccessed), { addSuffix: true }) : 'Never'
                }));

            // Distribution
            const getRange = (score: number) => {
                if (score >= 90) return '90-100%';
                if (score >= 80) return '80-89%';
                if (score >= 70) return '70-79%';
                if (score >= 60) return '60-69%';
                return 'Below 60%';
            };

            const distributionMap: Record<string, number> = { '90-100%': 0, '80-89%': 0, '70-79%': 0, '60-69%': 0, 'Below 60%': 0 };
            enrollments.forEach((e: any) => {
                const score = e.finalGrade || e.progress || 0; // Use progress if no grade
                distributionMap[getRange(score)]++;
            });

            const studentPerformance = Object.entries(distributionMap).map(([range, count]) => ({
                range,
                count,
                percentage: totalEnrollments > 0 ? (count / totalEnrollments) * 100 : 0
            }));


            // 4. Transform to analytics format
            const analyticsData = {
                overview: {
                    totalStudents: totalStudents,
                    activeStudents: enrollments.filter((e: any) => e.status === 'active').length,
                    averageProgress: Math.round(avgProgress),
                    completionRate: completionRate,
                    averageScore: Math.round(avgScore),
                    discussionPosts: discussionsCount,
                    averageEngagement: 72, // Still mocked derived metric
                    certificatesIssued: totalCompleted
                },
                courses: courses.map((c: any) => ({
                    id: c._id,
                    title: c.title,
                    students: c.studentCount || 0,
                    avgProgress: Math.round(c.avgProgress || 0),
                    completionRate: c.studentCount > 0 ? Math.round(((c.completedCount || 0) / c.studentCount) * 100) : 0,
                    avgScore: Math.round(c.avgScore || 0),
                    lastUpdated: c._updatedAt
                })),
                studentPerformance,
                engagementTrends: [ // Keeping mock for trends as it requires complex historical data aggregation
                    { week: 'Week 1', active: 82, completed: 12 },
                    { week: 'Week 2', active: 85, completed: 15 },
                    { week: 'Week 3', active: 88, completed: 18 },
                    { week: 'Week 4', active: 92, completed: 22 }
                ],
                topPerformers,
                strugglingStudents
            };

            setAnalytics(analyticsData);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setIsLoading(false);
        }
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

    if (!isAuthenticated) {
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

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900 pb-12">
            <div className="container mx-auto px-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Instructor Dashboard</h1>
                    <p className="text-gray-600 dark:text-gray-400">Monitor student performance and course engagement</p>
                </div>

                {/* Filters */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 mb-6">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            <select
                                value={timeframe}
                                onChange={(e) => setTimeframe(e.target.value as any)}
                                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white font-medium focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="week">This Week</option>
                                <option value="month">This Month</option>
                                <option value="all">All Time</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            <select
                                value={selectedCourse}
                                onChange={(e) => setSelectedCourse(e.target.value)}
                                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white font-medium focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">All Courses</option>
                                {analytics.courses.map((course: any) => (
                                    <option key={course.id} value={course.id}>{course.title}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatsCard
                        title="Total Enrollments"
                        value={analytics.overview.totalStudents}
                        subtitle={`${analytics.overview.activeStudents} active`}
                        icon={Users}
                        color="blue"
                        trend={{ value: 12, isPositive: true }}
                    />

                    <StatsCard
                        title="Avg. Progress"
                        value={`${analytics.overview.averageProgress}%`}
                        subtitle="Across all courses"
                        icon={TrendingUp}
                        color="green"
                        trend={{ value: 8, isPositive: true }}
                    />

                    <StatsCard
                        title="Completion Rate"
                        value={`${analytics.overview.completionRate}%`}
                        subtitle={`${analytics.overview.certificatesIssued} certificates`}
                        icon={CheckCircle}
                        color="purple"
                        trend={{ value: 5, isPositive: true }}
                    />

                    <StatsCard
                        title="Avg. Score"
                        value={`${analytics.overview.averageScore}%`}
                        subtitle={`${analytics.overview.discussionPosts} discussions`}
                        icon={MessageSquare}
                        color="orange"
                        trend={{ value: 15, isPositive: true }}
                    />
                </div>

                {/* Course Performance Table */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-8">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Course Performance</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="border-b border-gray-200 dark:border-gray-700">
                                <tr className="text-left">
                                    <th className="pb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Course</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700 dark:text-gray-300 text-center">Enrollments</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700 dark:text-gray-300 text-center">Avg Progress</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700 dark:text-gray-300 text-center">Completion</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700 dark:text-gray-300 text-center">Avg Score</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Last Updated</th>
                                </tr>
                            </thead>
                            <tbody>
                                {analytics.courses.map((course: any) => (
                                    <tr key={course.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="py-4">
                                            <p className="font-semibold text-gray-900 dark:text-white">{course.title}</p>
                                        </td>
                                        <td className="py-4 text-center">
                                            <span className="font-semibold text-gray-900 dark:text-white">{course.students}</span>
                                        </td>
                                        <td className="py-4 text-center">
                                            <div className="inline-flex items-center gap-2">
                                                <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                                                    <div
                                                        className="h-2 bg-blue-600 rounded-full"
                                                        style={{ width: `${course.avgProgress}%` }}
                                                    />
                                                </div>
                                                <span className="text-sm font-medium dark:text-gray-300">{course.avgProgress}%</span>
                                            </div>
                                        </td>
                                        <td className="py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${course.completionRate >= 50
                                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                                                }`}>
                                                {course.completionRate}%
                                            </span>
                                        </td>
                                        <td className="py-4 text-center">
                                            <span className="font-semibold text-gray-900 dark:text-white">{course.avgScore}%</span>
                                        </td>
                                        <td className="py-4">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                {new Date(course.lastUpdated).toLocaleDateString()}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Bottom Grid */}
                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Top Performers */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                            <Award className="w-6 h-6 text-yellow-600 dark:text-yellow-500" />
                            Top Performers (by progress & score)
                        </h3>
                        <div className="space-y-4">
                            {analytics.topPerformers.length > 0 ? (
                                analytics.topPerformers.map((student: any, index: number) => (
                                    <div key={index} className="flex items-center gap-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-lg border border-yellow-200 dark:border-yellow-900/30">
                                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                            #{index + 1}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-900 dark:text-white">{student.name}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                Score: {student.score}% • Progress: {student.progress}%
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 text-center">No student data yet.</p>
                            )}
                        </div>
                    </div>

                    {/* Students Needing Attention */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                            <Clock className="w-6 h-6 text-red-600 dark:text-red-500" />
                            Students Needing Attention
                        </h3>
                        <div className="space-y-4">
                            {analytics.strugglingStudents.length > 0 ? (
                                analytics.strugglingStudents.map((student: any, index: number) => (
                                    <div key={index} className="flex items-center gap-4 p-4 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-200 dark:border-red-900/30">
                                        <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white font-bold">
                                            !
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-900 dark:text-white">{student.name}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                Score: {student.score}% • Progress: {student.progress}%
                                            </p>
                                            <p className="text-xs text-red-700 dark:text-red-400 mt-1">
                                                Last active: {student.lastActive}
                                            </p>
                                        </div>
                                        <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                                            Contact
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 text-center">No students requiring immediate attention.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
