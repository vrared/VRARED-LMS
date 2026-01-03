import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { client } from '../../lib/sanity';

interface CreateDiscussionProps {
    courseId: string;
    lessonId?: string;
    studentId: string;
    onClose: () => void;
    onSubmit: () => void;
}

export default function CreateDiscussion({
    courseId,
    lessonId,
    studentId,
    onClose,
    onSubmit
}: CreateDiscussionProps) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (title.trim().length < 5) {
            setError('Title must be at least 5 characters');
            return;
        }

        if (content.trim().length < 10) {
            setError('Content must be at least 10 characters');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const discussionData: any = {
                _type: 'discussion',
                course: {
                    _type: 'reference',
                    _ref: courseId
                },
                author: {
                    _type: 'reference',
                    _ref: studentId
                },
                title,
                content: [
                    {
                        _type: 'block',
                        children: [
                            {
                                _type: 'span',
                                text: content
                            }
                        ]
                    }
                ],
                isPinned: false,
                isResolved: false,
                upvotes: 0,
                viewCount: 0,
                createdAt: new Date().toISOString(),
                lastActivityAt: new Date().toISOString()
            };

            // Add lesson reference if provided
            if (lessonId) {
                discussionData.lesson = {
                    _type: 'reference',
                    _ref: lessonId
                };
            }

            await client.create(discussionData);
            onSubmit();
            onClose();
        } catch (err) {
            console.error('Failed to create discussion:', err);
            setError('Failed to create discussion. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900">
                        {lessonId ? 'Ask a Question' : 'Start a Discussion'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Title *
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="What's your question or topic?"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            Be specific and concise - {title.length} characters
                        </p>
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Details *
                        </label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Provide more context... What have you tried? What specific help do you need?"
                            rows={8}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            {content.length} characters (minimum 10)
                        </p>
                    </div>

                    {/* Tips */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="text-sm font-semibold text-blue-900 mb-2">💡 Tips for great questions:</h4>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>• Be specific and clear</li>
                            <li>• Include what you've already tried</li>
                            <li>• Add relevant context or code snippets</li>
                            <li>• Check if your question was already asked</li>
                        </ul>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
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
                                    Posting...
                                </>
                            ) : (
                                'Post Discussion'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
