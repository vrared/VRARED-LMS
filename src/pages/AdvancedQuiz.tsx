import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle, Loader2, Trophy } from 'lucide-react';
import { client } from '../lib/sanity';
import { useAuth } from '../contexts/AuthContext';
import QuizQuestion from '../components/quiz/QuizQuestion';
import QuizTimer from '../components/quiz/QuizTimer';

interface QuizQuestion {
    _id: string;
    questionText: string;
    questionType: string;
    options: string[];
    correctAnswer: string;
    points: number;
    explanation?: string;
}

interface QuizSettings {
    isTimed: boolean;
    timeLimitMinutes?: number;
    maxAttempts?: number;
    showResultsImmediately: boolean;
    shuffleQuestions: boolean;
}

export default function AdvancedQuiz() {
    const { lessonId } = useParams<{ lessonId: string }>();
    const navigate = useNavigate();
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

    const [questions, setQuestions] = useState<QuizQuestion[]>([]);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [maxScore, setMaxScore] = useState(0);
    const [quizSettings, setQuizSettings] = useState<QuizSettings>({
        isTimed: false,
        showResultsImmediately: true,
        shuffleQuestions: false
    });
    const [attemptCount, setAttemptCount] = useState(0);

    useEffect(() => {
        if (lessonId && currentUser) {
            fetchQuizData();
        }
    }, [lessonId, currentUser]);

    const fetchQuizData = async () => {
        if (!currentUser || !lessonId) return;

        setIsLoading(true);
        try {
            // Fetch questions for this lesson
            const questionsData = await client.fetch(
                `*[_type == "question" && lesson._ref == $lessonId]{
                    _id,
                    questionText,
                    questionType,
                    options,
                    correctAnswer,
                    explanation,
                    points
                }`,
                { lessonId }
            );

            // Shuffle if needed
            let processedQuestions = questionsData;
            if (quizSettings.shuffleQuestions) {
                processedQuestions = [...questionsData].sort(() => Math.random() - 0.5);
            }

            setQuestions(processedQuestions);

            const totalPoints = questionsData.reduce((sum: number, q: any) => sum + (q.points || 0), 0);
            setMaxScore(totalPoints);

            // Fetch previous attempts
            const attempts = await client.fetch(
                `count(*[_type == "quizAttempt" && 
                  lesson._ref == $lessonId && 
                  student._ref == $studentId])`,
                {
                    lessonId,
                    studentId: currentUser._id
                }
            );

            setAttemptCount(attempts);
        } catch (error) {
            console.error('Error fetching quiz:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAnswerChange = (questionId: string, answer: string) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: answer
        }));
    };

    const handleTimeUp = () => {
        alert('Time is up! Your quiz will be auto-submitted.');
        handleSubmit();
    };

    const calculateScore = () => {
        let earnedPoints = 0;
        const detailedAnswers = questions.map(question => {
            const userAnswer = answers[question._id] || '';
            const isCorrect = userAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();
            const pointsEarned = isCorrect ? (question.points || 0) : 0;

            earnedPoints += pointsEarned;

            return {
                questionKey: question._id,
                studentAnswer: userAnswer,
                isCorrect,
                pointsEarned
            };
        });

        return { earnedPoints, detailedAnswers };
    };

    const handleSubmit = async () => {
        if (!currentUser) return;

        // Check if all questions answered
        const unansweredCount = questions.filter(q => !answers[q._id]).length;
        if (unansweredCount > 0 && !confirm(`You have ${unansweredCount} unanswered question(s). Submit anyway?`)) {
            return;
        }

        setIsSubmitting(true);

        try {
            const { earnedPoints, detailedAnswers } = calculateScore();
            const percentage = maxScore > 0 ? (earnedPoints / maxScore) * 100 : 0;

            // Save quiz attempt
            await client.create({
                _type: 'quizAttempt',
                student: {
                    _type: 'reference',
                    _ref: currentUser._id
                },
                lesson: {
                    _type: 'reference',
                    _ref: lessonId!
                },
                attemptNumber: attemptCount + 1,
                score: percentage,
                totalPoints: earnedPoints,
                maxPoints: maxScore,
                answers: detailedAnswers,
                timeSpent: quizSettings.isTimed && quizSettings.timeLimitMinutes ? quizSettings.timeLimitMinutes * 60 : 0,
                startedAt: new Date().toISOString(),
                submittedAt: new Date().toISOString(),
                passed: percentage >= 70 // Default passing score
            });

            setScore(earnedPoints);
            setHasSubmitted(true);

            if (!quizSettings.showResultsImmediately) {
                alert('Quiz submitted! Results will be available later.');
                navigate(-1);
            }
        } catch (error) {
            console.error('Error submitting quiz:', error);
            alert('Failed to submit quiz. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading quiz...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        window.location.href = '/lms/login';
        return null;
    }

    if (hasSubmitted && quizSettings.showResultsImmediately) {
        const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
        const passed = percentage >= 70;

        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center p-6">
                <div className="max-w-2xl w-full">
                    {/* Results Card */}
                    <div className={`p-8 rounded-2xl border-2 text-center ${passed ? 'bg-green-50 border-green-500 dark:bg-green-900/20 dark:border-green-600' : 'bg-red-50 border-red-500 dark:bg-red-900/20 dark:border-red-600'
                        }`}>
                        <div className="mb-4">
                            {passed ? (
                                <Trophy className="w-20 h-20 text-green-600 dark:text-green-500 mx-auto" />
                            ) : (
                                <AlertCircle className="w-20 h-20 text-red-600 dark:text-red-500 mx-auto" />
                            )}
                        </div>

                        <h2 className={`text-3xl font-bold mb-2 ${passed ? 'text-green-900 dark:text-green-400' : 'text-red-900 dark:text-red-400'
                            }`}>
                            {passed ? 'Congratulations!' : 'Keep Practicing!'}
                        </h2>

                        <p className={`text-lg mb-6 ${passed ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
                            }`}>
                            {passed ? 'You passed the quiz!' : 'You need 70% to pass.'}
                        </p>

                        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6">
                            <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
                                {score}/{maxScore}
                            </div>
                            <div className="text-2xl font-semibold text-gray-600 dark:text-gray-400">
                                {percentage.toFixed(1)}%
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => navigate(-1)}
                                className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                            >
                                Back to Course
                            </button>
                            {!passed && quizSettings.maxAttempts && attemptCount < quizSettings.maxAttempts && (
                                <button
                                    onClick={() => {
                                        setHasSubmitted(false);
                                        setAnswers({});
                                        fetchQuizData();
                                    }}
                                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                                >
                                    Try Again
                                </button>
                            )}
                        </div>

                        {quizSettings.maxAttempts && (
                            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                                Attempt {attemptCount + 1} of {quizSettings.maxAttempts}
                            </p>
                        )}
                    </div>

                    {/* Review Answers */}
                    <div className="mt-6 space-y-4">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Review Your Answers</h3>
                        {questions.map((question, index) => (
                            <QuizQuestion
                                key={question._id}
                                question={question}
                                questionNumber={index + 1}
                                userAnswer={answers[question._id]}
                                showFeedback={true}
                                onAnswerChange={() => { }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 pb-12">
            <div className="container mx-auto px-6 max-w-4xl">
                {/* Header */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Lesson Quiz</h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                {questions.length} question{questions.length !== 1 ? 's' : ''} • {maxScore} total points
                            </p>
                            {quizSettings.maxAttempts && (
                                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                                    Attempt {attemptCount + 1} of {quizSettings.maxAttempts}
                                </p>
                            )}
                        </div>
                        <div className="text-right">
                            <div className="text-3xl font-bold text-blue-600 dark:text-blue-500">{maxScore}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">points</div>
                        </div>
                    </div>
                </div>

                {/* Timer */}
                {quizSettings.isTimed && quizSettings.timeLimitMinutes && !hasSubmitted && (
                    <div className="mb-6">
                        <QuizTimer
                            durationMinutes={quizSettings.timeLimitMinutes}
                            onTimeUp={handleTimeUp}
                        />
                    </div>
                )}

                {/* Questions */}
                <div className="space-y-6">
                    {questions.map((question, index) => (
                        <QuizQuestion
                            key={question._id}
                            question={question}
                            questionNumber={index + 1}
                            userAnswer={answers[question._id]}
                            showFeedback={false}
                            onAnswerChange={handleAnswerChange}
                        />
                    ))}
                </div>

                {/* Submit Button */}
                <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Answered: {Object.keys(answers).length} of {questions.length}
                            </p>
                        </div>
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="px-8 py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-6 h-6" />
                                    Submit Quiz
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
