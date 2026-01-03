import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { client } from '../lib/sanity';
import { Clock, Users, Award, Star, TrendingUp, Filter } from 'lucide-react';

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
    };
    isFeatured: boolean;
}

export default function Courses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedLevel, setSelectedLevel] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const categories = [
        { value: 'all', label: 'All Categories' },
        { value: 'fundamentals', label: 'Real Estate Fundamentals' },
        { value: 'development', label: 'Property Development' },
        { value: 'brokerage', label: 'Brokerage & Sales' },
        { value: 'legal', label: 'Legal & Compliance' },
        { value: 'marketing', label: 'Marketing & Technology' },
        { value: 'certification', label: 'Professional Certification' }
    ];

    const levels = [
        { value: 'all', label: 'All Levels' },
        { value: 'beginner', label: 'Beginner' },
        { value: 'intermediate', label: 'Intermediate' },
        { value: 'advanced', label: 'Advanced' }
    ];

    useEffect(() => {
        document.title = "Professional Courses | VRARED Training";
        fetchCourses();
    }, []);

    useEffect(() => {
        filterCourses();
    }, [selectedCategory, selectedLevel, searchQuery, courses]);

    const fetchCourses = async () => {
        try {
            const query = `*[_type == "course" && isPublished == true] | order(isFeatured desc, _createdAt desc) {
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
                isFeatured
            }`;

            const data = await client.fetch(query);
            setCourses(data);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filterCourses = () => {
        let filtered = courses;

        if (selectedCategory !== 'all') {
            filtered = filtered.filter(course => course.category === selectedCategory);
        }

        if (selectedLevel !== 'all') {
            filtered = filtered.filter(course => course.level === selectedLevel);
        }

        if (searchQuery) {
            filtered = filtered.filter(course =>
                course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                course.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredCourses(filtered);
    };

    const getCategoryLabel = (value: string) => {
        return categories.find(cat => cat.value === value)?.label || value;
    };

    const getLevelBadgeColor = (level: string) => {
        switch (level) {
            case 'beginner': return 'bg-green-100 text-green-700';
            case 'intermediate': return 'bg-yellow-100 text-yellow-700';
            case 'advanced': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="pt-20 min-h-screen bg-slate-50">
            {/* Header */}
            <section className="bg-navy-950 text-white py-16">
                <div className="container mx-auto px-6">
                    <div className="max-w-3xl">
                        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
                            Professional Real Estate Courses
                        </h1>
                        <p className="text-xl text-gray-300 mb-8">
                            Master your craft with expert-led courses designed for the Ghanaian real estate market.
                        </p>

                        {/* Search Bar */}
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-6 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-gold-500"
                            />
                            <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </section>

            <div className="container mx-auto px-6 py-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:w-64 flex-shrink-0">
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
                            <div className="flex items-center gap-2 mb-6">
                                <Filter className="w-5 h-5 text-navy-900" />
                                <h3 className="font-bold text-navy-900">Filters</h3>
                            </div>

                            {/* Category Filter */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-3">Category</label>
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                >
                                    {categories.map(cat => (
                                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Level Filter */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">Level</label>
                                <select
                                    value={selectedLevel}
                                    onChange={(e) => setSelectedLevel(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-gold-500"
                                >
                                    {levels.map(level => (
                                        <option key={level.value} value={level.value}>{level.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Results Count */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <p className="text-sm text-gray-600">
                                    Showing <span className="font-bold text-navy-900">{filteredCourses.length}</span> {filteredCourses.length === 1 ? 'course' : 'courses'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Courses Grid */}
                    <div className="flex-1">
                        {isLoading ? (
                            <div className="grid md:grid-cols-2 gap-6">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
                                        <div className="bg-gray-200 h-48 rounded-xl mb-4"></div>
                                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredCourses.length === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <TrendingUp className="w-12 h-12 text-gray-400" />
                                </div>
                                <h3 className="text-2xl font-bold text-navy-900 mb-2">No courses found</h3>
                                <p className="text-gray-600 mb-6">Try adjusting your filters or search query</p>
                                <button
                                    onClick={() => {
                                        setSelectedCategory('all');
                                        setSelectedLevel('all');
                                        setSearchQuery('');
                                    }}
                                    className="px-6 py-3 bg-gold-500 text-white rounded-lg hover:bg-gold-600 transition-colors"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-6">
                                {filteredCourses.map(course => (
                                    <Link
                                        key={course._id}
                                        to={`/courses/${course.slug.current}`}
                                        className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100"
                                    >
                                        {/* Course Image */}
                                        <div className="relative h-48 bg-gradient-to-br from-navy-900 to-navy-800 overflow-hidden">
                                            {course.isFeatured && (
                                                <div className="absolute top-4 right-4 z-10">
                                                    <span className="bg-gold-500 text-navy-900 text-xs font-bold px-3 py-1 rounded-full">FEATURED</span>
                                                </div>
                                            )}
                                            {course.coverImage ? (
                                                <img
                                                    src={`${course.coverImage.asset.url}?w=600&h=400&fit=crop`}
                                                    alt={course.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Award className="w-16 h-16 text-gold-500/30" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Course Content */}
                                        <div className="p-6">
                                            {/* Category & Level */}
                                            <div className="flex items-center gap-2 mb-3">
                                                <span className="text-xs font-semibold text-gold-600 uppercase tracking-wide">
                                                    {getCategoryLabel(course.category)}
                                                </span>
                                                <span className={`text-xs font-semibold px-2 py-1 rounded ${getLevelBadgeColor(course.level)}`}>
                                                    {course.level}
                                                </span>
                                            </div>

                                            {/* Title */}
                                            <h3 className="font-serif text-xl font-bold text-navy-900 mb-2 group-hover:text-gold-600 transition-colors">
                                                {course.title}
                                            </h3>

                                            {/* Description */}
                                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                                {course.description}
                                            </p>

                                            {/* Instructor */}
                                            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
                                                <div className="w-8 h-8 bg-navy-100 rounded-full flex items-center justify-center text-navy-900 text-xs font-bold">
                                                    {course.instructor.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-navy-900">{course.instructor.name}</p>
                                                    <p className="text-xs text-gray-500">{course.instructor.title}</p>
                                                </div>
                                            </div>

                                            {/* Meta Info */}
                                            <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{course.duration} weeks</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Users className="w-4 h-4" />
                                                    <span>{course.totalLessons} lessons</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 fill-gold-400 text-gold-400" />
                                                    <span>4.8</span>
                                                </div>
                                            </div>

                                            {/* Pricing */}
                                            <div className="flex items-end justify-between">
                                                <div>
                                                    <p className="text-2xl font-bold text-navy-900">GHS {course.price.toLocaleString()}</p>
                                                    {course.memberPrice && (
                                                        <p className="text-sm text-green-600">Members: GHS {course.memberPrice.toLocaleString()}</p>
                                                    )}
                                                </div>
                                                <span className="text-gold-600 font-semibold group-hover:gap-2 flex items-center gap-1 transition-all">
                                                    View Course
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                    </svg>
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
