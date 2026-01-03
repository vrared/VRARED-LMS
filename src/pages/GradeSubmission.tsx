import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Download, Save, Loader2, FileText, Calendar, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { client } from '../lib/sanity';
import { useAuth } from '../contexts/AuthContext';

interface Student {
    _id: string;
    fullName: string;
    email: string;
}

interface Assignment {
    _id: string;
    title: string;
    maxPoints: number;
    lateSubmissionPenalty?: number;
    rubric?: Array<{
        criteria: string;
        points: number;
        description?: string;
    }>;
}

interface Submission {
    _id: string;
    status: 'submitted' | 'graded';
    grade?: number;
    feedback?: any[];
    submittedAt: string;
    isLate?: boolean;
    submittedFile?: {
        asset: {
            url: string;
        };
    };
    textSubmission?: string;
    student: Student;
    assignment: Assignment;
}

export default function GradeSubmission() {
    const { submissionId } = useParams<{ submissionId: string }>();
    const navigate = useNavigate();
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

    const [submission, setSubmission] = useState<Submission | null>(null);
    const [assignment, setAssignment] = useState<Assignment | null>(null);
    const [grade, setGrade] = useState<number>(0);
    const [feedback, setFeedback] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (submissionId) {
            fetchSubmission();
        }
    }, [submissionId]);

    const fetchSubmission = async () => {
        setIsLoading(true);
        try {
            const data = await client.fetch(
                `*[_type == "submission" && _id == $submissionId][0]{
                    _id,
                    status,
                    grade,
                    feedback,
                    submittedAt,
                    isLate,
                    submittedFile{
                        asset->{
                            url
                        }
                    },
                    textSubmission,
                    student->{
                        _id,
                        fullName,
                        email
                    },
                    assignment->{
                        _id,
                        title,
                        maxPoints,
                        rubric,
                        lateSubmissionPenalty
                    }
                }`,
                { submissionId }
            );

            setSubmission(data);
            setAssignment(data.assignment);
            setGrade(data.grade || 0);
            setFeedback(data.feedback ? getTextContent(data.feedback) : '');
        } catch (error) {
            console.error('Error fetching submission:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveGrade = async () => {
        if (!assignment || !currentUser) return;

        if (grade > assignment.maxPoints) {
            alert(`Grade cannot exceed ${assignment.maxPoints} points`);
            return;
        }

        setIsSaving(true);
        try {
            await client
                .patch(submissionId!)
                .set({
                    grade,
                    feedback: [
                        {
                            _type: 'block',
                            children: [
                                {
                                    _type: 'span',
                                    text: feedback
                                }
                            ]
                        }
                    ],
                    status: 'graded',
                    gradedAt: new Date().toISOString(),
                    gradedBy: currentUser.fullName
                })
                .commit();

            alert('Grade saved successfully!');
            fetchSubmission();
        } catch (error) {
            console.error('Error saving grade:', error);
            alert('Failed to save grade');
        } finally {
            setIsSaving(false);
        }
    };

    const handleRequestRevision = async () => {
        if (!submissionId) return;

        setIsSaving(true);
        try {
            await client
                .patch(submissionId)
                .set({
                    status: 'revision',
                    feedback: [
                        {
                            _type: 'block',
                            children: [
                                {
                                    _type: 'span',
                                    text: feedback
                                }
                            ]
                        }
                    ]
                })
                .commit();

            alert('Revision requested!');
            fetchSubmission();
        } catch (error) {
            console.error('Error requesting revision:', error);
            alert('Failed to request revision');
        } finally {
            setIsSaving(false);
        }
    };

    const getTextContent = (blocks: any[]) => {
        if (!blocks) return '';
        if (typeof blocks === 'string') return blocks;
        if (Array.isArray(blocks)) {
            return blocks
                .map(block => block.children?.map((child: any) => child.text).join(''))
                .join('\n\n');
        }
        return '';
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading submission...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        window.location.href = '/lms/login';
        return null;
    }

    if (!submission || !assignment) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <p className="text-gray-600 dark:text-gray-400">Submission not found</p>
            </div>
        );
    }

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900">
            <div className="container mx-auto px-6 py-8 max-w-6xl">

                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </button>

                {/* Header */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{assignment.title}</h1>
                            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                <span className="font-semibold text-gray-900 dark:text-white">{submission.student.fullName}</span>
                                <span>•</span>
                                <span>{submission.student.email}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    {format(new Date(submission.submittedAt), 'MMM d, yyyy h:mm a')}
                                </span>
                                {submission.isLate && (
                                    <>
                                        <span>•</span>
                                        <span className="text-red-600 dark:text-red-400 font-medium">Late</span>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Max Points</div>
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{assignment.maxPoints}</div>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Student's Submission */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Submitted File */}
                        {submission.submittedFile && (
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Submitted File</h3>
                                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">Student File</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                {format(new Date(submission.submittedAt), 'MMM d, yyyy')}
                                            </p>
                                        </div>
                                    </div>
                                    <a
                                        href={submission.submittedFile.asset.url}
                                        download
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        Download
                                    </a>
                                </div>
                            </div>
                        )}

                        {/* Text Submission */}
                        {submission.textSubmission && (
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Text Submission</h3>
                                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{submission.textSubmission}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Grading Panel */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 sticky top-24 space-y-6">
                            {/* Rubric Reference */}
                            {assignment.rubric && assignment.rubric.length > 0 && (
                                <div>
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-3">Rubric</h4>
                                    <div className="space-y-2">
                                        {assignment.rubric.map((item, index) => (
                                            <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {item.criteria}
                                                    </span>
                                                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                                                        {item.points}pts
                                                    </span>
                                                </div>
                                                {item.description && (
                                                    <p className="text-xs text-gray-600 dark:text-gray-400">{item.description}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Grade Input */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Grade (out of {assignment.maxPoints})
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max={assignment.maxPoints}
                                    value={grade}
                                    onChange={(e) => setGrade(Number(e.target.value))}
                                    className="w-full px-4 py-3 text-2xl font-bold text-center rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <div className="mt-2 flex items-center justify-between text-sm">
                                    <span className="text-gray-600 dark:text-gray-400">Percentage:</span>
                                    <span className="font-bold text-blue-600 dark:text-blue-400">
                                        {((grade / assignment.maxPoints) * 100).toFixed(1)}%
                                    </span>
                                </div>
                            </div>

                            {/* Feedback */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Feedback
                                </label>
                                <textarea
                                    value={feedback}
                                    onChange={(e) => setFeedback(e.target.value)}
                                    placeholder="Provide constructive feedback..."
                                    rows={6}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                />
                            </div>

                            {/* Actions */}
                            <div className="space-y-3">
                                <button
                                    onClick={handleSaveGrade}
                                    disabled={isSaving}
                                    className="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5" />
                                            Save Grade
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={handleRequestRevision}
                                    disabled={isSaving}
                                    className="w-full px-4 py-3 border border-orange-600 dark:border-orange-500 text-orange-700 dark:text-orange-400 rounded-lg font-semibold hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors disabled:opacity-50"
                                >
                                    Request Revision
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
