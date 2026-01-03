import { MessageSquare, ArrowUp, CheckCircle, Pin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

interface DiscussionThreadCardProps {
    discussion: {
        _id: string;
        title: string;
        author: {
            fullName: string;
        };
        upvotes: number;
        viewCount: number;
        isResolved: boolean;
        isPinned: boolean;
        createdAt: string;
        lastActivityAt?: string;
        replyCount?: number;
    };
    courseSlug: string;
}

export default function DiscussionThreadCard({ discussion, courseSlug }: DiscussionThreadCardProps) {
    return (
        <Link
            to={`/training/courses/${courseSlug}/discussions/${discussion._id}`}
            className="block p-6 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
        >
            <div className="flex items-start gap-4">
                {/* Upvote Button */}
                <div className="flex flex-col items-center gap-1 min-w-[50px]">
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            // TODO: Handle upvote
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <ArrowUp className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="text-sm font-semibold text-gray-700">
                        {discussion.upvotes}
                    </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 mb-2">
                        {discussion.isPinned && (
                            <Pin className="w-4 h-4 text-gold-600 flex-shrink-0 mt-1" />
                        )}
                        <h3 className="font-semibold text-lg text-gray-900 hover:text-blue-600 transition-colors">
                            {discussion.title}
                        </h3>
                        {discussion.isResolved && (
                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>
                            Asked by <strong>{discussion.author.fullName}</strong>
                        </span>
                        <span>•</span>
                        <span>
                            {formatDistanceToNow(new Date(discussion.createdAt), { addSuffix: true })}
                        </span>
                        {discussion.lastActivityAt && (
                            <>
                                <span>•</span>
                                <span>
                                    Last activity{' '}
                                    {formatDistanceToNow(new Date(discussion.lastActivityAt), { addSuffix: true })}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                        <MessageSquare className="w-4 h-4" />
                        <span>{discussion.replyCount || 0}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                        <span className="text-xs">👁️</span>
                        <span>{discussion.viewCount}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
