import { Calendar, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { formatDistanceToNow, isPast } from 'date-fns';
import { Link } from 'react-router-dom';

interface AssignmentCardProps {
    assignment: {
        _id: string;
        title: string;
        maxPoints: number;
        dueDate?: string;
        allowLateSubmission: boolean;
    };
    submission?: {
        _id: string;
        status: 'pending' | 'graded' | 'revision';
        grade?: number;
        submittedAt: string;
        isLate: boolean;
    };
    lessonSlug: string;
}

export default function AssignmentCard({ assignment, submission }: AssignmentCardProps) {
    const isOverdue = assignment.dueDate ? isPast(new Date(assignment.dueDate)) : false;
    const canSubmit = !isOverdue || assignment.allowLateSubmission;

    const getStatusBadge = () => {
        if (!submission) {
            if (isOverdue && !assignment.allowLateSubmission) {
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
                        <AlertCircle className="w-4 h-4" />
                        Overdue
                    </span>
                );
            }
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-semibold">
                    <Clock className="w-4 h-4" />
                    Not Submitted
                </span>
            );
        }

        if (submission.status === 'graded') {
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                    <CheckCircle className="w-4 h-4" />
                    Graded - {submission.grade}/{assignment.maxPoints}
                </span>
            );
        }

        if (submission.status === 'revision') {
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
                    <AlertCircle className="w-4 h-4" />
                    Needs Revision
                </span>
            );
        }

        return (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                <Clock className="w-4 h-4" />
                Pending Review
            </span>
        );
    };

    return (
        <Link
            to={`/assignments/${assignment._id}`}
            className="block p-6 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3 flex-1">
                    <div className="p-3 bg-blue-50 rounded-lg">
                        <FileText className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg text-gray-900 mb-1">{assignment.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="font-semibold">{assignment.maxPoints} points</span>
                            {assignment.dueDate && (
                                <>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        Due {formatDistanceToNow(new Date(assignment.dueDate), { addSuffix: true })}
                                    </span>
                                </>
                            )}
                            {submission?.isLate && (
                                <>
                                    <span>•</span>
                                    <span className="text-red-600 font-medium">Late Submission</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                {getStatusBadge()}
            </div>

            {submission?.status === 'graded' && submission.grade !== undefined && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Your Score</span>
                        <span className="text-2xl font-bold text-blue-600">
                            {submission.grade}/{assignment.maxPoints}
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${(submission.grade / assignment.maxPoints) * 100}%` }}
                        />
                    </div>
                </div>
            )}

            {!submission && canSubmit && (
                <div className="mt-4">
                    <button className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                        Submit Assignment
                    </button>
                </div>
            )}
        </Link>
    );
}
