import { useState, useEffect } from 'react';
import { Star, Edit } from 'lucide-react';
import ReviewCard from './ReviewCard';
import WriteReview from './WriteReview';
import { client } from '../../lib/sanity';

interface CourseReviewsProps {
    courseId: string;
    studentId?: string;
    hasCompletedCourse?: boolean;
}

export default function CourseReviews({ courseId, studentId, hasCompletedCourse = false }: CourseReviewsProps) {
    const [reviews, setReviews] = useState<any[]>([]);
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [ratingDistribution, setRatingDistribution] = useState<Record<number, number>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [showWriteReview, setShowWriteReview] = useState(false);
    const [sortBy, setSortBy] = useState<'recent' | 'helpful'>('recent');

    const fetchReviews = async () => {
        setIsLoading(true);
        try {
            const query = `*[_type == "courseReview" && course._ref == $courseId] | order(${sortBy === 'recent' ? 'createdAt desc' : 'helpful desc'
                }) {
                _id,
                rating,
                reviewText,
                helpful,
                isVerifiedPurchase,
                isFeatured,
                instructorResponse,
                createdAt,
                student-> {
                    fullName
                }
            }`;

            const data = await client.fetch(query, { courseId });
            setReviews(data);

            // Calculate average and distribution
            if (data.length > 0) {
                const sum = data.reduce((acc: number, r: any) => acc + r.rating, 0);
                setAverageRating(sum / data.length);
                setTotalReviews(data.length);

                // Calculate distribution
                const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
                data.forEach((r: any) => {
                    dist[r.rating] = (dist[r.rating] || 0) + 1;
                });
                setRatingDistribution(dist);
            }
        } catch (error) {
            console.error('Failed to fetch reviews:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, [courseId, sortBy]);

    const handleHelpful = async (reviewId: string) => {
        try {
            // Increment helpful count in Sanity
            const review = reviews.find(r => r._id === reviewId);
            if (review) {
                await client
                    .patch(reviewId)
                    .set({ helpful: (review.helpful || 0) + 1 })
                    .commit();
            }
        } catch (error) {
            console.error('Failed to update helpful count:', error);
        }
    };

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl p-8 animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-32 bg-gray-100 rounded"></div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl p-8 border border-gray-200">
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Student Reviews</h2>
                    {totalReviews > 0 && (
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <Star className="w-6 h-6 fill-yellow-500 text-yellow-500" />
                                <span className="text-2xl font-bold text-gray-900">
                                    {averageRating.toFixed(1)}
                                </span>
                            </div>
                            <span className="text-gray-600">
                                ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                            </span>
                        </div>
                    )}
                </div>

                {hasCompletedCourse && studentId && (
                    <button
                        onClick={() => setShowWriteReview(true)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                        <Edit className="w-5 h-5" />
                        Write a Review
                    </button>
                )}
            </div>

            {/* Rating Distribution */}
            {totalReviews > 0 && (
                <div className="mb-8 p-6 bg-gray-50 rounded-xl">
                    <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => {
                            const count = ratingDistribution[rating] || 0;
                            const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

                            return (
                                <div key={rating} className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 w-24">
                                        <span className="text-sm font-medium text-gray-700">{rating}</span>
                                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                                    </div>
                                    <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-yellow-500 transition-all duration-300"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                    <span className="text-sm text-gray-600 w-12 text-right">
                                        {count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Sort Controls */}
            {totalReviews > 0 && (
                <div className="flex items-center gap-2 mb-6">
                    <span className="text-sm font-medium text-gray-700">Sort by:</span>
                    <button
                        onClick={() => setSortBy('recent')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${sortBy === 'recent'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Most Recent
                    </button>
                    <button
                        onClick={() => setSortBy('helpful')}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${sortBy === 'helpful'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        Most Helpful
                    </button>
                </div>
            )}

            {/* Reviews List */}
            {reviews.length > 0 ? (
                <div className="space-y-6">
                    {reviews.map((review) => (
                        <ReviewCard
                            key={review._id}
                            review={review}
                            onHelpful={handleHelpful}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No reviews yet</h3>
                    <p className="text-gray-600">
                        {hasCompletedCourse
                            ? 'Be the first to review this course!'
                            : 'Complete the course to leave a review'}
                    </p>
                </div>
            )}

            {/* Write Review Modal */}
            {showWriteReview && studentId && (
                <WriteReview
                    courseId={courseId}
                    studentId={studentId}
                    onClose={() => setShowWriteReview(false)}
                    onSubmit={fetchReviews}
                />
            )}
        </div>
    );
}
