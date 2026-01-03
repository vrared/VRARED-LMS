import { useState } from 'react';
import { ThumbsUp, Check } from 'lucide-react';
import StarRating from './StarRating';
import { formatDistanceToNow } from 'date-fns';

interface ReviewCardProps {
    review: {
        _id: string;
        student: {
            fullName: string;
        };
        rating: number;
        reviewText: string;
        createdAt: string;
        helpful: number;
        isVerifiedPurchase: boolean;
        instructorResponse?: string;
        isFeatured?: boolean;
    };
    onHelpful?: (reviewId: string) => void;
}

export default function ReviewCard({ review, onHelpful }: ReviewCardProps) {
    const [hasVoted, setHasVoted] = useState(false);
    const [localHelpfulCount, setLocalHelpfulCount] = useState(review.helpful || 0);

    const handleHelpful = () => {
        if (!hasVoted) {
            setHasVoted(true);
            setLocalHelpfulCount(prev => prev + 1);
            if (onHelpful) {
                onHelpful(review._id);
            }
        }
    };

    return (
        <div className={`p-6 bg-white rounded-xl border ${review.isFeatured ? 'border-gold-500 shadow-lg' : 'border-gray-200'} hover:shadow-md transition-shadow`}>
            {review.isFeatured && (
                <div className="mb-3 inline-flex items-center gap-1 px-2 py-1 bg-gold-500/10 text-gold-700 rounded-full text-xs font-semibold">
                    <Check className="w-3 h-3" />
                    Featured Review
                </div>
            )}

            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900">{review.student.fullName}</h4>
                        {review.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                                <Check className="w-3 h-3" />
                                Verified
                            </span>
                        )}
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                </div>
                <span className="text-sm text-gray-500">
                    {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                </span>
            </div>

            {/* Review Text */}
            <p className="text-gray-700 leading-relaxed mb-4">{review.reviewText}</p>

            {/* Instructor Response */}
            {review.instructorResponse && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                    <p className="text-sm font-semibold text-blue-900 mb-1">Instructor Response:</p>
                    <p className="text-sm text-blue-800">{review.instructorResponse}</p>
                </div>
            )}

            {/* Helpful Button */}
            <div className="mt-4 pt-4 border-t border-gray-100">
                <button
                    onClick={handleHelpful}
                    disabled={hasVoted}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${hasVoted
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                >
                    <ThumbsUp className={`w-4 h-4 ${hasVoted ? 'fill-current' : ''}`} />
                    Helpful ({localHelpfulCount})
                </button>
            </div>
        </div>
    );
}
