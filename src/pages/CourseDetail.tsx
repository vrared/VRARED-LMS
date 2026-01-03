import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { client } from '../lib/sanity';
import { Clock, Users, Award, Star, CheckCircle, PlayCircle, Download, ArrowLeft } from 'lucide-react';
import CourseReviews from '../components/reviews/CourseReviews';

interface Course {
    _id: string;
    title: string;
    slug: { current: string };
    description: string;
    category: string;
    level: string;
    price: number;
    memberPrice: number;
    duration: number;
    totalLessons: number;
    coverImage?: any;
    instructor: {
        name: string;
        title: string;
        photo?: any;
        bio?: string;
    };
    whatYouWillLearn: string[];
    curriculum: {
        title: string;
        lessons: {
            title: string;
            duration: number;
            isFree: boolean;
        }[];
    }[];
    requirements: string[];
    isFeatured: boolean;
    passingScore?: number;
    certificateTitle?: string;
}

export default function CourseDetail() {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [course, setCourse] = useState<Course | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedModule, setSelectedModule] = useState(0);

    useEffect(() => {
        if (slug) {
            fetchCourse();
        }
    }, [slug]);

    const fetchCourse = async () => {
        try {
            const query = `*[_type == "course" && slug.current == $slug][0]{
                _id,
                title,
                slug,
                description,
                category,
                level,
                price,
                memberPrice,
                duration,
                totalLessons,
                coverImage,
                instructor,
                whatYouWillLearn,
                curriculum,
                requirements,
                isFeatured,
                passingScore,
                certificateTitle
            }`;

            const data = await client.fetch(query, { slug });
            setCourse(data);
            document.title = data ? `${data.title} | VRARED Training` : 'Course | VRARED Training';
        } catch (error) {
            console.error('Error fetching course:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading course...</p>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="min-h-screen bg-slate-50 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-navy-900 mb-2">Course Not Found</h2>
                    <p className="text-gray-600 mb-6">The course you're looking for doesn't exist.</p>
                    <Link to="/training/courses" className="text-gold-600 hover:text-gold-700 font-semibold">
                        ← Back to Courses
                    </Link>
                </div>
            </div>
        );
    }

    const totalDuration = course.curriculum?.reduce((total, module) =>
        total + module.lessons.reduce((sum, lesson) => sum + lesson.duration, 0), 0
    ) || 0;

    return (
        <div className="pt-20 min-h-screen bg-slate-50">
            {/* Hero Section */}
            <section className="bg-navy-950 text-white py-12">
                <div className="container mx-auto px-6">
                    <button
                        onClick={() => navigate('/training/courses')}
                        className="flex items-center gap-2 text-gray-300 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Courses
                    </button>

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
                                <div className="flex items-center gap-2">
                                    <Star className="w-5 h-5 fill-gold-400 text-gold-400" />
                                    <span>4.8 (120 reviews)</span>
                                </div>
                            </div>

                            {/* Instructor */}
                            <div className="mt-8 pt-8 border-t border-white/10">
                                <p className="text-sm text-gray-400 mb-3">Instructor</p>
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-gold-500 rounded-full flex items-center justify-center text-navy-900 font-bold text-xl">
                                        {course.instructor.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-lg">{course.instructor.name}</p>
                                        <p className="text-gray-400">{course.instructor.title}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Enrollment Card */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-2xl p-6 shadow-xl sticky top-24">
                                {course.coverImage && (
                                    <div className="aspect-video bg-gradient-to-br from-navy-900 to-navy-800 rounded-xl mb-6 overflow-hidden">
                                        <img
                                            src={`${course.coverImage.asset.url}?w=800&h=450&fit=crop`}
                                            alt={course.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                )}

                                <div className="mb-6">
                                    <div className="flex items-baseline gap-2 mb-2">
                                        <span className="text-3xl font-bold text-navy-900">GHS {course.price.toLocaleString()}</span>
                                    </div>
                                    {course.memberPrice && (
                                        <p className="text-sm text-green-600 font-semibold">
                                            Members: GHS {course.memberPrice.toLocaleString()} (Save {Math.round((1 - course.memberPrice / course.price) * 100)}%)
                                        </p>
                                    )}
                                </div>

                                <Link
                                    to="/signin"
                                    className="block w-full py-4 bg-gold-500 text-navy-950 font-bold text-center rounded-xl hover:bg-gold-400 transition-colors mb-3"
                                >
                                    Enroll Now
                                </Link>

                                <p className="text-center text-sm text-gray-500 mb-6">
                                    30-day money-back guarantee
                                </p>

                                <div className="border-t border-gray-200 pt-6 space-y-3">
                                    <h4 className="font-bold text-navy-900 mb-3">This course includes:</h4>
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <PlayCircle className="w-5 h-5 text-navy-900" />
                                        <span>{totalDuration} minutes of video</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <Download className="w-5 h-5 text-navy-900" />
                                        <span>Downloadable resources</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <Award className="w-5 h-5 text-navy-900" />
                                        <span>Certificate of completion</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600">
                                        <CheckCircle className="w-5 h-5 text-navy-900" />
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
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* What You'll Learn */}
                        {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                                <h2 className="text-2xl font-serif font-bold text-navy-900 mb-6">What You'll Learn</h2>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {course.whatYouWillLearn.map((item, index) => (
                                        <div key={index} className="flex items-start gap-3">
                                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                            <span className="text-gray-700">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Course Curriculum */}
                        {course.curriculum && course.curriculum.length > 0 && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                                <h2 className="text-2xl font-serif font-bold text-navy-900 mb-6">Course Curriculum</h2>
                                <div className="space-y-3">
                                    {course.curriculum.map((module, moduleIndex) => (
                                        <div key={moduleIndex} className="border border-gray-200 rounded-xl overflow-hidden">
                                            <button
                                                onClick={() => setSelectedModule(selectedModule === moduleIndex ? -1 : moduleIndex)}
                                                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-navy-900 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                                                        {moduleIndex + 1}
                                                    </div>
                                                    <span className="font-semibold text-navy-900">{module.title}</span>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <span className="text-sm text-gray-500">{module.lessons.length} lessons</span>
                                                    <svg
                                                        className={`w-5 h-5 text-gray-400 transition-transform ${selectedModule === moduleIndex ? 'rotate-180' : ''}`}
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </div>
                                            </button>
                                            {selectedModule === moduleIndex && (
                                                <div className="border-t border-gray-200 bg-slate-50">
                                                    {module.lessons.map((lesson, lessonIndex) => (
                                                        <div key={lessonIndex} className="flex items-center justify-between p-4 hover:bg-white transition-colors">
                                                            <div className="flex items-center gap-3">
                                                                <PlayCircle className="w-4 h-4 text-gray-400" />
                                                                <span className="text-gray-700">{lesson.title}</span>
                                                            </div>
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-sm text-gray-500">{lesson.duration} min</span>
                                                                {lesson.isFree && (
                                                                    <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-700 rounded">
                                                                        Preview
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Requirements */}
                        {course.requirements && course.requirements.length > 0 && (
                            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                                <h2 className="text-2xl font-serif font-bold text-navy-900 mb-6">Requirements</h2>
                                <ul className="space-y-2">
                                    {course.requirements.map((req, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <span className="text-gold-500 mt-1">•</span>
                                            <span className="text-gray-700">{req}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Student Reviews */}
                        <CourseReviews
                            courseId={course._id}
                            studentId={undefined} // TODO: Get from auth context
                            hasCompletedCourse={false} // TODO: Check enrollment status
                        />
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        {/* Instructor Bio */}
                        {course.instructor.bio && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                                <h3 className="font-bold text-navy-900 mb-4">About the Instructor</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{course.instructor.bio}</p>
                            </div>
                        )}

                        {/* Certificate Info */}
                        <div className="bg-gradient-to-br from-gold-50 to-gold-100 rounded-2xl p-6 border border-gold-200">
                            <Award className="w-12 h-12 text-gold-600 mb-4" />
                            <h3 className="font-bold text-navy-900 mb-2">Earn a Certificate</h3>
                            <p className="text-sm text-gray-700 mb-4">
                                Complete this course and pass the final exam to receive your official {course.certificateTitle || 'Real Estate'} certificate.
                            </p>
                            {course.passingScore && (
                                <p className="text-xs text-gray-600">
                                    Passing score: {course.passingScore}%
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
