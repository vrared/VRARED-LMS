import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import StarRating from './StarRating';
import { client } from '../../lib/sanity';

interface WriteReviewProps {
    courseId: string;
    studentId: string;
    onClose: () => void;
    onSubmit: () => void;
}

export default function WriteReview({ courseId, studentId, onClose, onSubmit }: WriteReviewProps) {
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (rating === 0) {
            setError('Please select a rating');
            return;
        }

        if (reviewText.trim().length < 10) {
            setError('Please write at least 10 characters');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            // Create the review in Sanity
            await client.create({
                _type: 'courseReview',
                course: {
                    _type: 'reference',
                    _ref: courseId
                },
                student: {
                    _type: 'reference',
                    _ref: studentId
                },
                rating,
                reviewText,
                helpful: 0,
                isVerifiedPurchase: true, // Assuming they completed the course
                isFeatured: false,
                createdAt: new Date().toISOString()
            });

            onSubmit();
            onClose();
        } catch (err) {
            console.error('Failed to submit review:', err);
            setError('Failed to submit review. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900">Write a Review</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Rating */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Your Rating *
                        </label>
                        <StarRating
                            rating={rating}
                            size="lg"
                            interactive
                            onRatingChange={setRating}
                        />
                        {rating > 0 && (
                            <p className="mt-2 text-sm text-gray-600">
                                {rating === 5 && '⭐ Outstanding!'}
                                {rating === 4 && '👍 Great!'}
                                {rating === 3 && '😊 Good'}
                                {rating === 2 && '😐 Fair'}
                                {rating === 1 && '👎 Poor'}
                            </p>
                        )}
                    </div>

                    {/* Review Text */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Your Review *
                        </label>
                        <textarea
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="Share your experience with this course. What did you learn? Would you recommend it?"
                            rows={6}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            {reviewText.length} characters (minimum 10)
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                'Submit Review'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
