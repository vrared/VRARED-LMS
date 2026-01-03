import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Play, CheckCircle, ChevronLeft, ChevronRight,
    BookOpen, Award, Menu, X
} from 'lucide-react';
import { client, writeClient } from '../sanityClient';
import { useAuth } from '../contexts/AuthContext';

interface Lesson {
    _id: string;
    title: string;
    duration: number;
    videoUrl?: string;
    content?: string;
    resources?: { title: string; url: string }[];
    isCompleted?: boolean;
}

interface Module {
    title: string;
    lessons: Lesson[];
}

export default function CoursePlayer() {
    const { courseId } = useParams<{ courseId: string }>();
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

    const [course, setCourse] = useState<any>(null);
    const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (courseId && currentUser) {
            fetchCourseData();
            loadProgress();
        }
    }, [courseId, currentUser]);

    const fetchCourseData = async () => {
        setIsLoading(true);
        try {
            const courseData = await client.fetch(
                `*[_type == "course" && _id == $courseId][0]{
                    _id,
                    title,
                    "instructor": instructor->name,
                    "curriculum": modules[]{
                        title,
                        "lessons": lessons[]->{
                            _id,
                            title,
                            duration,
                            "videoUrl": video.asset->url,
                            content,
                            resources
                        }
                    }
                }`,
                { courseId }
            );

            if (courseData) {
                setCourse(courseData);
            }
        } catch (error) {
            console.error('Error fetching course:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const loadProgress = async () => {
        if (!currentUser || !courseId) return;
        try {
            const enrollment = await client.fetch(
                `*[_type == "enrollment" && student._ref == $studentId && course._ref == $courseId][0]{
                    progress,
                    completedLessons
                }`,
                { studentId: currentUser._id, courseId }
            );

            if (enrollment) {
                setCompletedLessons(enrollment.completedLessons || []);
            }
        } catch (error) {
            console.error("Error loading progress", error);
        }
    };

    const saveProgress = async (lessonId: string) => {
        if (!currentUser || !courseId) return;

        const updatedCompleted = [...completedLessons];
        if (!updatedCompleted.includes(lessonId)) {
            updatedCompleted.push(lessonId);
            setCompletedLessons(updatedCompleted);

            try {
                const allLessonsCount = getAllLessons().length;
                const progress = Math.round((updatedCompleted.length / allLessonsCount) * 100);

                // Update Sanity using writeClient
                const enrollmentId = await client.fetch(
                    `*[_type == "enrollment" && student._ref == $studentId && course._ref == $courseId][0]._id`,
                    { studentId: currentUser._id, courseId }
                );

                if (enrollmentId) {
                    await writeClient.patch(enrollmentId).set({
                        completedLessons: updatedCompleted,
                        progress: progress
                    }).commit();
                }

            } catch (error) {
                console.error("Failed to save progress", error);
            }
        }
    };

    const getAllLessons = (): Lesson[] => {
        if (!course || !course.curriculum) return [];
        return course.curriculum.flatMap((module: Module) => module.lessons || []);
    };

    const currentLesson = getAllLessons()[currentLessonIndex];

    const handleLessonComplete = () => {
        if (currentLesson) {
            saveProgress(currentLesson._id);

            const allLessons = getAllLessons();
            if (currentLessonIndex < allLessons.length - 1) {
                setCurrentLessonIndex(currentLessonIndex + 1);
            }
        }
    };

    const handleNextLesson = () => {
        const allLessons = getAllLessons();
        if (currentLessonIndex < allLessons.length - 1) {
            setCurrentLessonIndex(currentLessonIndex + 1);
        }
    };

    const handlePreviousLesson = () => {
        if (currentLessonIndex > 0) {
            setCurrentLessonIndex(currentLessonIndex - 1);
        }
    };

    const isLessonCompleted = (lessonId: string) => completedLessons.includes(lessonId);

    const progressPercentage = course && getAllLessons().length > 0 ? Math.round((completedLessons.length / getAllLessons().length) * 100) : 0;

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading course...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        window.location.href = '/lms/login';
        return null;
    }

    if (!course) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-4">Course not found</h2>
                    <Link to="/lms/dashboard" className="text-gold-600 hover:text-gold-700 font-medium">
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    const allLessons = getAllLessons();
    const isLastLesson = currentLessonIndex === allLessons.length - 1;
    const allLessonsCompleted = completedLessons.length === allLessons.length;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex flex-col">
            {/* Top Navigation */}
            <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
                        >
                            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>

                        <Link to="/lms/dashboard" className="flex items-center gap-2">
                            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            <span className="font-medium text-gray-700 dark:text-gray-300">Back to Dashboard</span>
                        </Link>
                    </div>

                    <div className="hidden md:block text-center flex-1">
                        <h1 className="font-serif text-lg font-bold text-navy-900 dark:text-white">{course.title}</h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{course.instructor || 'Instructor Name'}</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2">
                            <div className="text-right">
                                <p className="text-sm font-semibold text-navy-900 dark:text-white">{progressPercentage}% Complete</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{completedLessons.length} of {allLessons.length} lessons</p>
                            </div>
                            <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gold-500 transition-all duration-500"
                                    style={{ width: `${progressPercentage}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="flex flex-1 overflow-hidden">
                {/* Lesson Sidebar */}
                <aside className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:relative z-40 w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto transition-transform h-full`}>
                    <div className="p-6">
                        <h2 className="font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
                            <BookOpen className="w-5 h-5" />
                            Course Content
                        </h2>

                        <div className="space-y-6">
                            {course.curriculum && course.curriculum.map((module: Module, moduleIndex: number) => (
                                <div key={moduleIndex}>
                                    <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-3">{module.title}</h3>
                                    <div className="space-y-2">
                                        {module.lessons && module.lessons.map((lesson: Lesson, lessonIndex: number) => {
                                            const globalIndex = course.curriculum
                                                .slice(0, moduleIndex)
                                                .reduce((acc: number, m: Module) => acc + (m.lessons ? m.lessons.length : 0), 0) + lessonIndex;

                                            const isActive = globalIndex === currentLessonIndex;
                                            const isCompleted = isLessonCompleted(lesson._id);

                                            return (
                                                <button
                                                    key={lesson._id}
                                                    onClick={() => setCurrentLessonIndex(globalIndex)}
                                                    className={`w-full text-left p-3 rounded-lg transition-colors ${isActive
                                                        ? 'bg-gold-50 dark:bg-gold-900/20 border-2 border-gold-500'
                                                        : 'border-2 border-transparent hover:bg-gray-50 dark:hover:bg-gray-700'
                                                        }`}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex-shrink-0 mt-0.5">
                                                            {isCompleted ? (
                                                                <CheckCircle className="w-5 h-5 text-green-500" />
                                                            ) : isActive ? (
                                                                <Play className="w-5 h-5 text-gold-600 dark:text-gold-400" />
                                                            ) : (
                                                                <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-500 rounded-full" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className={`text-sm font-medium mb-1 ${isActive ? 'text-gold-700 dark:text-gold-400' : 'text-gray-900 dark:text-gray-200'}`}>
                                                                {lesson.title}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">{lesson.duration || 10} min</p>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {allLessonsCompleted && (
                            <Link
                                to={`/lms/courses/${courseId}/exam`}
                                className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-gold-500 to-gold-600 text-navy-950 font-bold rounded-lg hover:from-gold-400 hover:to-gold-500 transition-all shadow-lg"
                            >
                                <Award className="w-5 h-5" />
                                Take Final Exam
                            </Link>
                        )}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto">
                    <div className="max-w-4xl mx-auto p-6">
                        {/* Video Player */}
                        <div className="bg-black rounded-2xl overflow-hidden mb-6 aspect-video">
                            {currentLesson?.videoUrl ? (
                                <div className="w-full h-full flex items-center justify-center">
                                    <video
                                        controls
                                        className="w-full h-full object-contain"
                                        src={currentLesson.videoUrl}
                                    >
                                        Your browser does not support the video tag.
                                    </video>
                                </div>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-white">
                                    <div className="text-center">
                                        <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                        <p>No video available for this lesson</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Lesson Info */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-6 border border-gray-100 dark:border-gray-700">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h2 className="font-serif text-2xl font-bold text-navy-900 dark:text-white mb-2">
                                        {currentLesson?.title}
                                    </h2>
                                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                        <span>Lesson {currentLessonIndex + 1} of {allLessons.length}</span>
                                        <span>•</span>
                                        <span>{currentLesson?.duration || 10} minutes</span>
                                    </div>
                                </div>

                                {!isLessonCompleted(currentLesson?._id || '') && (
                                    <button
                                        onClick={handleLessonComplete}
                                        className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        Mark Complete
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="flex items-center justify-between pb-8">
                            <button
                                onClick={handlePreviousLesson}
                                disabled={currentLessonIndex === 0}
                                className="flex items-center gap-2 px-6 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                Previous
                            </button>

                            {isLastLesson && allLessonsCompleted ? (
                                <Link
                                    to={`/lms/courses/${courseId}/exam`}
                                    className="flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors"
                                >
                                    Take Final Exam
                                    <Award className="w-4 h-4" />
                                </Link>
                            ) : (
                                <button
                                    onClick={handleNextLesson}
                                    disabled={isLastLesson}
                                    className="flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
