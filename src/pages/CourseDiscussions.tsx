import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Filter, Search, ArrowLeft } from 'lucide-react';
import { client } from '../lib/sanity';
import { useAuth } from '../contexts/AuthContext';
import DiscussionThreadCard from '../components/discussions/DiscussionThreadCard';
import CreateDiscussion from '../components/discussions/CreateDiscussion';

interface Course {
    _id: string;
    title: string;
    slug: { current: string };
}

interface Discussion {
    _id: string;
    title: string;
    upvotes: number;
    viewCount: number;
    isResolved: boolean;
    isPinned: boolean;
    createdAt: string;
    lastActivityAt: string;
    author: {
        fullName: string;
    };
    replyCount: number;
}

export default function CourseDiscussions() {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

    const [discussions, setDiscussions] = useState<Discussion[]>([]);
    const [course, setCourse] = useState<Course | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [filterBy, setFilterBy] = useState<'all' | 'unanswered' | 'resolved'>('all');
    const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (slug) {
            fetchCourseAndDiscussions();
        }
    }, [slug, filterBy, sortBy]);

    const fetchCourseAndDiscussions = async () => {
        setIsLoading(true);
        try {
            // Fetch course details
            const courseData = await client.fetch(
                `*[_type == "course" && slug.current == $slug][0]{
                    _id,
                    title,
                    slug
                }`,
                { slug }
            );
            setCourse(courseData);

            if (!courseData) return;

            // Build discussion query based on filters
            let discussionQuery = `*[_type == "discussion" && course._ref == $courseId`;

            if (filterBy === 'unanswered') {
                // Approximate unanswered by checking local reply count or if we tracked it in schema
                // For now, let's just fetch all and filter in post-processing or use simple heuristic if schema supports it
                // Using replyCount if projected, but GROQ projection happens after filter. 
                // Enhanced query:
                discussionQuery += `]`;
                // We'll filter unanswered in memory for simplicity unless we add replyCount to document
            } else if (filterBy === 'resolved') {
                discussionQuery += ` && isResolved == true]`;
            } else {
                discussionQuery += `]`;
            }

            discussionQuery += ` | order(${sortBy === 'recent' ? 'lastActivityAt desc' : 'upvotes desc'}) {
                _id,
                title,
                upvotes,
                viewCount,
                isResolved,
                isPinned,
                createdAt,
                lastActivityAt,
                author->{
                    fullName
                },
                "replyCount": count(*[_type == "discussionReply" && discussion._ref == ^._id])
            }`;

            const discussionsData = await client.fetch(discussionQuery, {
                courseId: courseData._id
            });

            // Post-filter for unanswered if needed (since GROQ filter on computed field is hard without joining)
            let finalDiscussions = discussionsData;
            if (filterBy === 'unanswered') {
                finalDiscussions = discussionsData.filter((d: any) => d.replyCount === 0);
            }

            setDiscussions(finalDiscussions);
        } catch (error) {
            console.error('Error fetching discussions:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredDiscussions = discussions.filter(d =>
        d.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading discussions...</p>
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
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <p className="text-gray-600 dark:text-gray-400">Course not found</p>
            </div>
        );
    }

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900">
            {/* Header */}
            <section className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="container mx-auto px-6 py-8">
                    <button
                        onClick={() => navigate(`/courses/${slug}/learn`)} // corrected path
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Course
                    </button>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Discussions</h1>
                            <p className="text-gray-600 dark:text-gray-400">{course.title}</p>
                        </div>

                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                            New Discussion
                        </button>
                    </div>
                </div>
            </section>

            {/* Filters and Search */}
            <section className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        {/* Search */}
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search discussions..."
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Filters */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                <select
                                    value={filterBy}
                                    onChange={(e) => setFilterBy(e.target.value as any)}
                                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="all">All Discussions</option>
                                    <option value="unanswered">Unanswered</option>
                                    <option value="resolved">Resolved</option>
                                </select>
                            </div>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="recent">Most Recent</option>
                                <option value="popular">Most Popular</option>
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            {/* Discussions List */}
            <section className="container mx-auto px-6 py-8">
                {filteredDiscussions.length > 0 ? (
                    <div className="space-y-4">
                        {filteredDiscussions.map((discussion) => (
                            <DiscussionThreadCard
                                key={discussion._id}
                                discussion={discussion}
                                courseSlug={slug!}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            💬
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            {searchQuery ? 'No matching discussions' : 'No discussions yet'}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            {searchQuery
                                ? 'Try a different search term'
                                : 'Be the first to start a discussion!'}
                        </p>
                        {!searchQuery && (
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                                Start a Discussion
                            </button>
                        )}
                    </div>
                )}
            </section>

            {/* Create Discussion Modal */}
            {showCreateModal && currentUser && (
                <CreateDiscussion
                    courseId={course._id}
                    studentId={currentUser._id}
                    onClose={() => setShowCreateModal(false)}
                    onSubmit={fetchCourseAndDiscussions}
                />
            )}
        </div>
    );
}
