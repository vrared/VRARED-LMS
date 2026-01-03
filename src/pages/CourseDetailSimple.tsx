import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, Users, Award, CheckCircle, ArrowLeft, BookOpen } from 'lucide-react';
import { client, writeClient } from '../sanityClient';
import { useAuth } from '../contexts/AuthContext';

export default function CourseDetailSimple() {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const { isAuthenticated, currentUser } = useAuth();
    const [course, setCourse] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCourse = async () => {
            setIsLoading(true);
            try {
                // Real Sanity query using readonly client
                const data = await client.fetch(
                    `*[_type == "course" && slug.current == $slug][0]{
                        _id,
                        title,
                        "slug": slug.current,
                        description,
                        category,
                        level,
                        price,
                        memberPrice,
                        duration,
                        "totalLessons": count(modules[].lessons[]),
                        instructor->{
                            name,
                            title,
                            bio,
                            "avatar": avatar.asset->url
                        },
                        "whatYouWillLearn": learningOutcomes,
                        requirements,
                        qualifiesForMembership
                    }`,
                    { slug }
                );

                if (data) {
                    setCourse(data);
                    document.title = `${data.title} | VRARED LMS`;
                }
            } catch (error) {
                console.error("Error fetching course details:", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (slug) {
            fetchCourse();
        }
    }, [slug]);

    const handleEnroll = async () => {
        if (!isAuthenticated) {
            // Redirect to signup page
            navigate('/lms/signup');
            return;
        }

        if (!course || !currentUser) return;

        // In a real app, this would trigger a payment flow
        // For now, we'll simulate enrollment directly or redirect to a mock dashboard
        try {
            // Check if already enrolled
            const existingEnrollment = await client.fetch(
                `*[_type == "enrollment" && student._ref == $studentId && course._ref == $courseId][0]`,
                { studentId: currentUser._id, courseId: course._id }
            );

            if (existingEnrollment) {
                alert('You are already enrolled in this course!');
                navigate('/lms/dashboard');
                return;
            }

            // Create enrollment (Simulation for now as payment is missing)
            // Use writeClient for creation
            await writeClient.create({
                _type: 'enrollment',
                student: { _type: 'reference', _ref: currentUser._id },
                course: { _type: 'reference', _ref: course._id },
                enrolledAt: new Date().toISOString(),
                progress: 0,
                status: 'in-progress',
                completedLessons: []
            });

            alert('Great! You\'re enrolled in this course.');
            navigate('/lms/dashboard');

        } catch (error) {
            console.error("Enrollment error:", error);
            alert("Failed to enroll. Please try again.");
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading course details...</p>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <BookOpen className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-2">Course Not Found</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">The course you're looking for doesn't exist.</p>
                    <Link to="/courses" className="text-gold-600 hover:text-gold-700 font-semibold">
                        ← Back to Courses
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="pb-12 bg-slate-50 dark:bg-gray-900 min-h-screen">
            {/* Breadcrumb / Back Navigation */}
            <div className="container mx-auto px-6 py-6">
                <Link to="/courses" className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-navy-900 dark:hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                    <span className="font-medium">Back to Courses</span>
                </Link>
            </div>
            {/* Hero Section */}
            <section className="bg-navy-950 text-white py-12">
                <div className="container mx-auto px-6">
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Course Info */}
                        <div className="lg:col-span-2">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-xs font-bold px-3 py-1 bg-gold-500 text-navy-900 rounded-full uppercase">
                                    {course.category}
                                </span>
                                <span className="text-xs font-semibold px-3 py-1 bg-white/10 rounded-full">
                                    {course.level}
                                </span>
                                {course.qualifiesForMembership && (
                                    <span className="text-xs font-bold px-3 py-1 bg-green-500  text-white rounded-full flex items-center gap-1">
                                        <Award className="w-3 h-3" />
                                        Qualifies for Membership
                                    </span>
                                )}
                            </div>

                            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
                                {course.title}
                            </h1>

                            <p className="text-xl text-gray-300 mb-6 leading-relaxed">
                                {course.description}
                            </p>

                            {/* Course Stats */}
                            <div className="flex flex-wrap gap-6 text-sm">
                                <div className="flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-gold-500" />
                                    <span>{course.duration} weeks</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-gold-500" />
                                    <span>{course.totalLessons} lessons</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Award className="w-5 h-5 text-gold-500" />
                                    <span>Certificate included</span>
                                </div>
                            </div>

                            {/* Instructor */}
                            <div className="mt-8 pt-8 border-t border-white/10">
                                <p className="text-sm text-gray-400 mb-3">Instructor</p>
                                <div className="flex items-center gap-4">
                                    {course.instructor?.avatar ? (
                                        <img src={course.instructor.avatar} alt={course.instructor.name} className="w-14 h-14 rounded-full object-cover border-2 border-gold-500" />
                                    ) : (
                                        <div className="w-14 h-14 bg-gold-500 rounded-full flex items-center justify-center text-navy-900 font-bold text-xl">
                                            {course.instructor?.name?.charAt(0) || 'I'}
                                        </div>
                                    )}

                                    <div>
                                        <p className="font-semibold text-lg">{course.instructor?.name || 'Instructor Name'}</p>
                                        <p className="text-gray-400">{course.instructor?.title || 'Title'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Enrollment Card */}
                        <div className="lg:col-span-1">
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl sticky top-24 border border-gray-100 dark:border-gray-700">
                                <div className="aspect-video bg-gradient-to-br from-navy-900 to-navy-800 rounded-xl mb-6 flex items-center justify-center">
                                    <BookOpen className="w-16 h-16 text-gold-500" />
                                </div>

                                <div className="mb-6">
                                    <div className="flex items-baseline gap-2 mb-2">
                                        <span className="text-3xl font-bold text-navy-900 dark:text-white">GHS {course.price?.toLocaleString() || '0'}</span>
                                    </div>
                                    {course.memberPrice && (
                                        <p className="text-sm text-green-600 dark:text-green-400 font-semibold">
                                            Members: GHS {course.memberPrice.toLocaleString()} (Save {Math.round((1 - course.memberPrice / course.price) * 100)}%)
                                        </p>
                                    )}
                                </div>

                                <button
                                    onClick={handleEnroll}
                                    className="block w-full py-4 bg-gold-500 text-navy-950 font-bold text-center rounded-xl hover:bg-gold-400 transition-colors mb-3"
                                >
                                    {isAuthenticated ? 'Enroll Now' : 'Sign Up to Enroll'}
                                </button>

                                <p className="text-center text-xs text-gray-600 dark:text-gray-400 mb-6">
                                    {isAuthenticated ? 'Start learning immediately after enrollment' : 'Create your free account to enroll'}
                                </p>

                                <div className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-3">
                                    <h4 className="font-bold text-navy-900 dark:text-white mb-3">This course includes:</h4>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                        <span>{course.totalLessons} video lessons</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                        <span>Downloadable resources</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                        <span>Certificate of completion</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                        <span>Lifetime access</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Course Content */}
            <section className="container mx-auto px-6 py-12">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* What You'll Learn */}
                    {course.whatYouWillLearn && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h2 className="text-2xl font-serif font-bold text-navy-900 dark:text-white mb-6">What You'll Learn</h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                {course.whatYouWillLearn.map((item: string, index: number) => (
                                    <div key={index} className="flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                        <span className="text-gray-700 dark:text-gray-300">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Requirements */}
                    {course.requirements && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h2 className="text-2xl font-serif font-bold text-navy-900 dark:text-white mb-6">Requirements</h2>
                            <ul className="space-y-2">
                                {course.requirements.map((req: string, index: number) => (
                                    <li key={index} className="flex items-start gap-3">
                                        <span className="text-gold-500 mt-1">•</span>
                                        <span className="text-gray-700 dark:text-gray-300">{req}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Instructor Bio */}
                    {course.instructor?.bio && (
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h2 className="text-2xl font-serif font-bold text-navy-900 dark:text-white mb-6">About the Instructor</h2>
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{course.instructor.bio}</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
