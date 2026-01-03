import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { TrendingUp, Users, Target, AlertTriangle } from 'lucide-react';
import { client } from '../lib/sanity';

export default function QuizAnalytics() {
    const { lessonId } = useParams<{ lessonId: string }>();
    const [analytics, setAnalytics] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (lessonId) {
            fetchAnalytics();
        }
    }, [lessonId]);

    const fetchAnalytics = async () => {
        setIsLoading(true);
        try {
            // Fetch all attempts for this lesson/quiz
            const attempts = await client.fetch(
                `*[_type == "quizAttempt" && lesson._ref == $lessonId]{
                    _id,
                    score,
                    totalPoints,
                    maxPoints,
                    passed,
                    attemptNumber,
                    timeSpent,
                    answers,
                    student->{
                        fullName
                    }
                }`,
                { lessonId }
            );

            // Calculate statistics
            const totalAttempts = attempts.length;
            const uniqueStudents = new Set(attempts.map((a: any) => a.student._id)).size;
            const passedAttempts = attempts.filter((a: any) => a.passed).length;
            const passRate = totalAttempts > 0 ? (passedAttempts / totalAttempts) * 100 : 0;

            const scores = attempts.map((a: any) => a.score);
            const averageScore = scores.length > 0
                ? scores.reduce((sum: number, s: number) => sum + s, 0) / scores.length
                : 0;

            // Question-level analytics
            const questionStats: Record<string, { total: number; correct: number; questionText: string }> = {};

            attempts.forEach((attempt: any) => {
                attempt.answers?.forEach((answer: any) => {
                    const questionId = answer.question._ref;
                    if (!questionStats[questionId]) {
                        questionStats[questionId] = { total: 0, correct: 0, questionText: '' };
                    }
                    questionStats[questionId].total++;
                    if (answer.isCorrect) {
                        questionStats[questionId].correct++;
                    }
                });
            });

            // Get question details
            const questionIds = Object.keys(questionStats);
            if (questionIds.length > 0) {
                const questions = await client.fetch(
                    `*[_type == "question" && _id in $questionIds]{
                        _id,
                        questionText
                    }`,
                    { questionIds }
                );

                questions.forEach((q: any) => {
                    if (questionStats[q._id]) {
                        questionStats[q._id].questionText = q.questionText;
                    }
                });
            }

            const questionAnalytics = Object.entries(questionStats).map(([id, stats]) => ({
                id,
                questionText: stats.questionText,
                totalAnswers: stats.total,
                correctAnswers: stats.correct,
                correctRate: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0
            })).sort((a, b) => a.correctRate - b.correctRate); // Sort by difficulty (hardest first)

            setAnalytics({
                totalAttempts,
                uniqueStudents,
                passRate,
                averageScore,
                questionAnalytics,
                recentAttempts: attempts.slice(0, 10)
            });
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading analytics...</p>
                </div>
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="min-h-screen bg-slate-50 pt-20 flex items-center justify-center">
                <p className="text-gray-600">No data available</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-20 pb-12">
            <div className="container mx-auto px-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Quiz Analytics</h1>

                {/* Summary Cards */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Users className="w-8 h-8 text-blue-600" />
                            <span className="text-sm font-medium text-gray-600">Total Attempts</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{analytics.totalAttempts}</div>
                        <p className="text-sm text-gray-500 mt-1">
                            {analytics.uniqueStudents} unique student{analytics.uniqueStudents !== 1 ? 's' : ''}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <TrendingUp className="w-8 h-8 text-green-600" />
                            <span className="text-sm font-medium text-gray-600">Average Score</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">
                            {analytics.averageScore.toFixed(1)}%
                        </div>
                        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${analytics.averageScore}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Target className="w-8 h-8 text-purple-600" />
                            <span className="text-sm font-medium text-gray-600">Pass Rate</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">
                            {analytics.passRate.toFixed(1)}%
                        </div>
                        <p className="text-sm text-gray-500 mt-1">70% required to pass</p>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <AlertTriangle className="w-8 h-8 text-orange-600" />
                            <span className="text-sm font-medium text-gray-600">Difficult Questions</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">
                            {analytics.questionAnalytics.filter((q: any) => q.correctRate < 50).length}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">\u003c50% correct rate</p>
                    </div>
                </div>

                {/* Question Difficulty Analysis */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Question Difficulty</h2>
                    <div className="space-y-4">
                        {analytics.questionAnalytics.slice(0, 10).map((question: any, index: number) => (
                            <div key={question.id} className="p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-900 mb-1">
                                            Q{index + 1}: {question.questionText.substring(0, 80)}...
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {question.correctAnswers} / {question.totalAnswers} students got this right
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${question.correctRate >= 70
                                            ? 'bg-green-100 text-green-700'
                                            : question.correctRate >= 40
                                                ? 'bg-yellow-100 text-yellow-700'
                                                : 'bg-red-100 text-red-700'
                                        }`}>
                                        {question.correctRate.toFixed(0)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full ${question.correctRate >= 70
                                                ? 'bg-green-600'
                                                : question.correctRate >= 40
                                                    ? 'bg-yellow-600'
                                                    : 'bg-red-600'
                                            }`}
                                        style={{ width: `${question.correctRate}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Attempts */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Attempts</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="border-b border-gray-200">
                                <tr className="text-left">
                                    <th className="pb-3 text-sm font-semibold text-gray-700">Student</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700">Attempt</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700">Score</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700">Points</th>
                                    <th className="pb-3 text-sm font-semibold text-gray-700">Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                {analytics.recentAttempts.map((attempt: any) => (
                                    <tr key={attempt._id} className="border-b border-gray-100">
                                        <td className="py-3 text-gray-900">{attempt.student.fullName}</td>
                                        <td className="py-3 text-gray-600">#{attempt.attemptNumber}</td>
                                        <td className="py-3">
                                            <span className={`font-semibold ${attempt.score >= 70 ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                {attempt.score.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="py-3 text-gray-600">
                                            {attempt.totalPoints}/{attempt.maxPoints}
                                        </td>
                                        <td className="py-3">
                                            {attempt.passed ? (
                                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                                                    Passed
                                                </span>
                                            ) : (
                                                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
                                                    Failed
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
