import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { client } from '../lib/sanity';

interface EnrolledCourse {
    _id: string; // enrollment ID
    progress: number;
    totalLessons: number;
    completedLessons: string[];
    lastAccessed: string;
    course: {
        _id: string;
        title: string;
        slug: { current: string };
        thumbnail?: any;
        instructor?: {
            name: string;
        };
    };
}

export default function MyCourses() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [courses, setCourses] = useState<EnrolledCourse[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        document.title = 'My Learning | VRARED LMS';
        if (isAuthenticated && currentUser) {
            fetchMyCourses();
        }
    }, [isAuthenticated, currentUser]);

    const fetchMyCourses = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            const data = await client.fetch(`
                *[_type == "enrollment" && student._ref == $studentId && status != "dropped"] | order(lastAccessed desc) {
                    _id,
                    progress,
                    totalLessons,
                    completedLessons,
                    lastAccessed,
                    course->{
                        _id,
                        title,
                        slug,
                        thumbnail,
                        instructor->{
                            name
                        }
                    }
                }
            `, { studentId: currentUser._id });

            setCourses(data);
        } catch (error) {
            console.error('Error fetching my courses:', error);
            setCourses([]);
        } finally {
            setIsLoading(false);
        }
    };

    if (authLoading || isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        window.location.href = '/lms/login';
        return null;
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-navy-100 text-navy-600 rounded-xl dark:bg-navy-800 dark:text-navy-300">
                    <BookOpen className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white">My Learning</h1>
                    <p className="text-gray-600 dark:text-gray-400">Track your progress and continue learning</p>
                </div>
            </div>

            {courses.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">No Courses Yet</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">You haven't enrolled in any courses yet.</p>
                    <Link to="/courses" className="inline-block px-6 py-3 bg-navy-900 text-white rounded-lg font-bold hover:bg-navy-800 transition-colors">
                        Browse Courses
                    </Link>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((enrollment) => (
                        <div key={enrollment._id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                            <div className="h-48 bg-gray-200 dark:bg-gray-700 relative">
                                {enrollment.course.thumbnail ? (
                                    <img src={enrollment.course.thumbnail} alt={enrollment.course.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <BookOpen className="w-12 h-12 text-gray-400" />
                                    </div>
                                )}
                                <div className="absolute top-4 right-4 bg-white/90 dark:bg-gray-900/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-navy-900 dark:text-white">
                                    {Math.round(enrollment.progress)}% Complete
                                </div>
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="font-bold text-lg text-navy-900 dark:text-white mb-1 line-clamp-2">{enrollment.course.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                    {enrollment.course.instructor?.name || 'VRARED Instructor'}
                                </p>

                                <div className="mt-auto space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                            <span>Progress</span>
                                            <span>
                                                {enrollment.completedLessons ? enrollment.completedLessons.length : 0}
                                                /
                                                {enrollment.totalLessons} Lessons
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gold-500 rounded-full transition-all duration-300"
                                                style={{ width: `${Math.round(enrollment.progress)}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <Link to={`/courses/${enrollment.course._id}/learn`} className="block w-full py-2 bg-navy-50 dark:bg-navy-900/30 text-navy-900 dark:text-white text-center rounded-lg font-semibold hover:bg-navy-100 dark:hover:bg-navy-900/50 transition-colors">
                                        Continue Learning
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
