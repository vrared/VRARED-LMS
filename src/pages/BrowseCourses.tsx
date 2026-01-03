import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Users, Award, ArrowRight, BookOpen } from 'lucide-react';
import { client } from '../lib/sanity';

interface Course {
    _id: string;
    title: string;
    slug: { current: string };
    description: string;
    category: string;
    level: string;
    price: number;
    memberPrice?: number;
    duration: number;
    totalLessons: number;
    coverImage?: any;
    instructor?: {
        name: string;
    };
    qualifiesForMembership?: boolean;
    membershipType?: string;
    thumbnail?: any;
}

export default function Courses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedLevel, setSelectedLevel] = useState('All');

    useEffect(() => {
        document.title = 'Browse Courses | VRARED LMS';
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        setIsLoading(true);
        try {
            const data = await client.fetch(`
                *[_type == "course"] | order(createdAt desc) {
                    _id,
                    title,
                    slug,
                    description,
                    category,
                    level,
                    price,
                    memberPrice,
                    duration,
                    "totalLessons": count(lessons),
                    coverImage,
                    thumbnail,
                    instructor->{
                        name
                    },
                    qualifiesForMembership,
                    membershipType
                }
            `);
            setCourses(data);
        } catch (error) {
            console.error('Error fetching courses:', error);
            // Fallback to empty array or handle error appropriately
            setCourses([]);
        } finally {
            setIsLoading(false);
        }
    };

    // Filter logic
    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
        const matchesLevel = selectedLevel === 'All' || course.level === selectedLevel;

        return matchesSearch && matchesCategory && matchesLevel;
    });

    const categories = ['All', ...new Set(courses.map(c => c.category))];
    const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading courses...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl font-bold text-navy-900 mb-2">Browse Courses</h1>
                    <p className="text-gray-600">Explore our comprehensive real estate curriculum</p>
                </div>
            </div>

            {/* Header */}
            <div className="bg-navy-950 text-white py-12">
                <div className="container mx-auto px-6">
                    <div className="max-w-3xl">
                        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
                            Explore Our Courses
                        </h1>
                        <p className="text-lg text-gray-300">
                            Level up your real estate career with expert-led courses
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        {/* Category Filter */}
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>

                        {/* Level Filter */}
                        <select
                            value={selectedLevel}
                            onChange={(e) => setSelectedLevel(e.target.value)}
                            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                        >
                            {levels.map(level => (
                                <option key={level} value={level}>{level}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Course Grid */}
            <div className="container mx-auto px-6 py-12">
                {filteredCourses.length === 0 ? (
                    <div className="text-center py-12">
                        <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-navy-900 mb-2">No Courses Found</h3>
                        <p className="text-gray-600">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <>
                        <p className="text-gray-600 mb-6">
                            Showing {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
                        </p>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredCourses.map((course) => (
                                <div key={course._id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all group">
                                    {/* Course Image */}
                                    <div className="aspect-video bg-gradient-to-br from-navy-900 to-navy-800 relative overflow-hidden">
                                        {course.coverImage ? (
                                            <img
                                                src={`${course.coverImage.asset.url}?w=600&h=400&fit=crop`}
                                                alt={course.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <BookOpen className="w-16 h-16 text-gold-500" />
                                            </div>
                                        )}

                                        {/* Qualifying Badge */}
                                        {course.qualifiesForMembership && (
                                            <div className="absolute top-3 right-3">
                                                <span className="px-3 py-1 bg-gold-500 text-navy-950 text-xs font-bold rounded-full flex items-center gap-1">
                                                    <Award className="w-3 h-3" />
                                                    Qualifies for Membership
                                                </span>
                                            </div>
                                        )}

                                        {/* Category Badge */}
                                        <div className="absolute top-3 left-3">
                                            <span className="px-3 py-1 bg-white/90 text-navy-900 text-xs font-bold rounded-full">
                                                {course.category}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Course Info */}
                                    <div className="p-6">
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-700 rounded">
                                                {course.level}
                                            </span>
                                            <span className="text-xs text-gray-500">by {course.instructor?.name || 'VRARED Instructor'}</span>
                                        </div>

                                        <h3 className="font-bold text-lg text-navy-900 mb-2 line-clamp-2 group-hover:text-gold-600 transition-colors">
                                            {course.title}
                                        </h3>

                                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                            {course.description}
                                        </p>

                                        {/* Course Stats */}
                                        <div className="flex items-center gap-4 text-xs text-gray-500 mb-4 pb-4 border-b border-gray-100">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                <span>{course.duration} weeks</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Users className="w-4 h-4" />
                                                <span>{course.totalLessons} lessons</span>
                                            </div>
                                        </div>

                                        {/* Price & CTA */}
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="text-2xl font-bold text-navy-900">
                                                    GHS {course.price.toLocaleString()}
                                                </div>
                                                {course.memberPrice && (
                                                    <div className="text-xs text-green-600 font-semibold">
                                                        Member: GHS {course.memberPrice.toLocaleString()}
                                                    </div>
                                                )}
                                            </div>

                                            <Link
                                                to={`/courses/${course.slug.current}`}
                                                className="flex items-center gap-2 px-4 py-2 bg-gold-500 text-navy-950 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                                            >
                                                View
                                                <ArrowRight className="w-4 h-4" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
