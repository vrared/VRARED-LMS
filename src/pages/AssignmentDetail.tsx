import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, FileText, CheckCircle, Download } from 'lucide-react';
import { format } from 'date-fns';
import { client } from '../lib/sanity';
import { useAuth } from '../contexts/AuthContext';
import SubmitAssignment from '../components/assignments/SubmitAssignment';

interface Assignment {
    _id: string;
    title: string;
    description: any[];
    instructions?: any[];
    dueDate?: string;
    maxPoints: number;
    allowedFileTypes?: string[];
    maxFileSize?: number;
    allowLateSubmission?: boolean;
    lateSubmissionPenalty?: number;
    rubric?: Array<{
        points: number;
        criteria: string;
        description?: string;
    }>;
    lesson?: {
        _id: string;
        title: string;
    };
}

interface Submission {
    _id: string;
    status: 'submitted' | 'graded';
    grade?: number;
    feedback?: any[];
    submittedAt: string;
    gradedAt?: string;
    isLate?: boolean;
    submittedFile?: {
        asset: {
            url: string;
        };
    };
    textSubmission?: string;
}

export default function AssignmentDetail() {
    const { assignmentId } = useParams<{ assignmentId: string }>();
    const navigate = useNavigate();
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

    const [assignment, setAssignment] = useState<Assignment | null>(null);
    const [submission, setSubmission] = useState<Submission | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showSubmitForm, setShowSubmitForm] = useState(false);

    useEffect(() => {
        if (assignmentId && currentUser) {
            fetchAssignmentAndSubmission();
        }
    }, [assignmentId, currentUser]);

    const fetchAssignmentAndSubmission = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            // Fetch assignment
            const assignmentData = await client.fetch(
                `*[_type == "assignment" && _id == $assignmentId][0]{
                    _id,
                    title,
                    description,
                    instructions,
                    dueDate,
                    maxPoints,
                    allowedFileTypes,
                    maxFileSize,
                    allowLateSubmission,
                    lateSubmissionPenalty,
                    rubric,
                    lesson->{
                        _id,
                        title
                    }
                }`,
                { assignmentId }
            );

            setAssignment(assignmentData);

            // Fetch student's submission if exists
            const submissionData = await client.fetch(
                `*[_type == "submission" && assignment._ref == $assignmentId && student._ref == $studentId][0]{
                    _id,
                    status,
                    grade,
                    feedback,
                    submittedAt,
                    gradedAt,
                    isLate,
                    submittedFile{
                        asset->{
                            url
                        }
                    },
                    textSubmission
                }`,
                {
                    assignmentId,
                    studentId: currentUser._id
                }
            );

            setSubmission(submissionData);
        } catch (error) {
            console.error('Error fetching assignment:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getTextContent = (blocks: any[]) => {
        if (!blocks) return '';
        // If it's a string, return it directly
        if (typeof blocks === 'string') return blocks;

        // If it's an array of blocks (Portable Text)
        if (Array.isArray(blocks)) {
            return blocks
                .map(block => {
                    if (block._type !== 'block' || !block.children) {
                        return '';
                    }
                    return block.children.map((child: any) => child.text).join('');
                })
                .join('\n\n');
        }

        return '';
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading assignment...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        window.location.href = '/lms/login';
        return null;
    }

    if (!assignment) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <p className="text-gray-600 dark:text-gray-400">Assignment not found</p>
            </div>
        );
    }

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900 pb-12">
            {/* Header */}
            <section className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="container mx-auto px-6 py-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                    </button>

                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{assignment.title}</h1>
                            {assignment.lesson && (
                                <p className="text-gray-600 dark:text-gray-400">From: {assignment.lesson.title}</p>
                            )}
                        </div>

                        <div className="text-right">
                            <div className="text-3xl font-bold text-blue-600 dark:text-blue-500 mb-1">
                                {assignment.maxPoints} pts
                            </div>
                            {assignment.dueDate && (
                                <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2 justify-end">
                                    <Calendar className="w-4 h-4" />
                                    Due {format(new Date(assignment.dueDate), 'MMM d, yyyy h:mm a')}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Content */}
            <section className="container mx-auto px-6 py-8 max-w-5xl">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Description */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Description</h2>
                            <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                {getTextContent(assignment.description)}
                            </div>
                        </div>

                        {/* Instructions */}
                        {assignment.instructions && (
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 p-6">
                                <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300 mb-4">Instructions</h2>
                                <div className="prose dark:prose-invert max-w-none text-blue-800 dark:text-blue-200 whitespace-pre-wrap">
                                    {getTextContent(assignment.instructions)}
                                </div>
                            </div>
                        )}

                        {/* Rubric */}
                        {assignment.rubric && assignment.rubric.length > 0 && (
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Grading Rubric</h2>
                                <div className="space-y-3">
                                    {assignment.rubric.map((item, index) => (
                                        <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                            <div className="flex-shrink-0 w-16 text-center">
                                                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                                    {item.points}pts
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-900 dark:text-white mb-1">{item.criteria}</h4>
                                                {item.description && (
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Submission Form or View */}
                        {!submission ? (
                            showSubmitForm ? (
                                <SubmitAssignment
                                    assignmentId={assignment._id}
                                    studentId={currentUser?._id || ''}
                                    maxFileSize={assignment.maxFileSize || 10}
                                    allowedFileTypes={assignment.allowedFileTypes || []}
                                    dueDate={assignment.dueDate || new Date().toISOString()} // Fallback just in case
                                    onSubmit={() => {
                                        setShowSubmitForm(false);
                                        fetchAssignmentAndSubmission();
                                    }}
                                    onCancel={() => setShowSubmitForm(false)}
                                />
                            ) : (
                                <button
                                    onClick={() => setShowSubmitForm(true)}
                                    className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                                >
                                    Submit Assignment
                                </button>
                            )
                        ) : (
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Your Submission</h3>
                                    {submission.status === 'graded' ? (
                                        <span className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full font-semibold">
                                            <CheckCircle className="w-5 h-5" />
                                            Graded - {submission.grade}/{assignment.maxPoints}
                                        </span>
                                    ) : (
                                        <span className="px-4 py-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full font-semibold">
                                            Pending Review
                                        </span>
                                    )}
                                </div>

                                {submission.submittedFile && (
                                    <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white">Submitted File</p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    {format(new Date(submission.submittedAt), 'MMM d, yyyy h:mm a')}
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
                                )}

                                {submission.textSubmission && (
                                    <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <p className="font-medium text-gray-900 dark:text-white mb-2">Text Submission:</p>
                                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{submission.textSubmission}</p>
                                    </div>
                                )}

                                {submission.feedback && (
                                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                        <p className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Instructor Feedback:</p>
                                        <div className="text-blue-800 dark:text-blue-200 whitespace-pre-wrap">
                                            {getTextContent(submission.feedback)}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 sticky top-24">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Submission Details</h3>

                            <div className="space-y-4 text-sm">
                                {assignment.allowedFileTypes && assignment.allowedFileTypes.length > 0 && (
                                    <div>
                                        <p className="text-gray-600 dark:text-gray-400 mb-1">Allowed File Types:</p>
                                        <p className="font-medium text-gray-900 dark:text-white">
                                            {assignment.allowedFileTypes.join(', ').toUpperCase()}
                                        </p>
                                    </div>
                                )}

                                <div>
                                    <p className="text-gray-600 dark:text-gray-400 mb-1">Max File Size:</p>
                                    <p className="font-medium text-gray-900 dark:text-white">{assignment.maxFileSize || 10} MB</p>
                                </div>

                                <div>
                                    <p className="text-gray-600 dark:text-gray-400 mb-1">Late Submissions:</p>
                                    <p className="font-medium text-gray-900 dark:text-white">
                                        {assignment.allowLateSubmission ? (
                                            <>
                                                Allowed
                                                {assignment.lateSubmissionPenalty && (
                                                    <span className="block text-orange-600 dark:text-orange-400 text-xs mt-1">
                                                        {assignment.lateSubmissionPenalty}% penalty
                                                    </span>
                                                )}
                                            </>
                                        ) : (
                                            'Not Allowed'
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
