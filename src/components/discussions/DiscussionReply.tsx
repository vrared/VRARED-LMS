import { useState } from 'react';
import { ArrowUp, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface DiscussionReplyProps {
    reply: {
        _id: string;
        author: {
            fullName: string;
        };
        content: any[];
        upvotes: number;
        isBestAnswer: boolean;
        createdAt: string;
        editedAt?: string;
    };
    canMarkBestAnswer?: boolean;
    onUpvote?: (replyId: string) => void;
    onMarkBestAnswer?: (replyId: string) => void;
}

export default function DiscussionReply({
    reply,
    canMarkBestAnswer = false,
    onUpvote,
    onMarkBestAnswer
}: DiscussionReplyProps) {
    const [hasUpvoted, setHasUpvoted] = useState(false);
    const [localUpvotes, setLocalUpvotes] = useState(reply.upvotes || 0);

    const handleUpvote = () => {
        if (!hasUpvoted) {
            setHasUpvoted(true);
            setLocalUpvotes(prev => prev + 1);
            if (onUpvote) {
                onUpvote(reply._id);
            }
        }
    };

    // Extract text from Sanity block content
    const getTextContent = (blocks: any[]) => {
        return blocks
            .map(block => block.children?.map((child: any) => child.text).join(''))
            .join('\n\n');
    };

    return (
        <div className={`p-6 rounded-xl border ${reply.isBestAnswer
            ? 'bg-green-50 border-green-300'
            : 'bg-white border-gray-200'
            }`}>
            {/* Best Answer Badge */}
            {reply.isBestAnswer && (
                <div className="mb-4 inline-flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-full text-sm font-semibold">
                    <CheckCircle className="w-4 h-4" />
                    Best Answer
                </div>
            )}

            <div className="flex gap-4">
                {/* Upvote Section */}
                <div className="flex flex-col items-center gap-2">
                    <button
                        onClick={handleUpvote}
                        disabled={hasUpvoted}
                        className={`p-2 rounded-lg transition-all ${hasUpvoted
                            ? 'bg-blue-100 text-blue-600'
                            : 'hover:bg-gray-100 text-gray-600'
                            }`}
                    >
                        <ArrowUp className={`w-5 h-5 ${hasUpvoted ? 'fill-current' : ''}`} />
                    </button>
                    <span className={`text-sm font-semibold ${hasUpvoted ? 'text-blue-600' : 'text-gray-700'
                        }`}>
                        {localUpvotes}
                    </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                                {reply.author.fullName.charAt(0)}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">{reply.author.fullName}</p>
                                <p className="text-sm text-gray-500">
                                    {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                                    {reply.editedAt && ' (edited)'}
                                </p>
                            </div>
                        </div>

                        {/* Mark as Best Answer */}
                        {canMarkBestAnswer && !reply.isBestAnswer && (
                            <button
                                onClick={() => onMarkBestAnswer && onMarkBestAnswer(reply._id)}
                                className="px-3 py-1.5 border border-green-500 text-green-700 rounded-lg text-sm font-medium hover:bg-green-50 transition-colors flex items-center gap-2"
                            >
                                <CheckCircle className="w-4 h-4" />
                                Mark as Best
                            </button>
                        )}
                    </div>

                    {/* Reply Content */}
                    <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {getTextContent(reply.content)}
                    </div>
                </div>
            </div>
        </div>
    );
}
