import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, Award, CheckCircle, XCircle, AlertCircle, ChevronRight, Loader2 } from 'lucide-react';
import { client, writeClient } from '../sanityClient';
import { useAuth } from '../contexts/AuthContext';

interface Question {
    _id: string; // Mapped from _key for Sanity objects
    question: string;
    options: string[];
    correctAnswer: number;
}

interface ExamResult {
    score: number;
    percentage: number;
    passed: boolean;
    answers: { questionId: string; selectedAnswer: number; isCorrect: boolean }[];
}

export default function ExamInterface() {
    const { courseId } = useParams<{ courseId: string }>();
    const navigate = useNavigate();
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

    const [course, setCourse] = useState<any>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: number }>({});
    const [timeRemaining, setTimeRemaining] = useState<number>(3600); // Default 60 mins
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [examResult, setExamResult] = useState<ExamResult | null>(null);
    const [hasStarted, setHasStarted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (courseId && currentUser) {
            fetchExamData();
        }
    }, [courseId, currentUser]);

    useEffect(() => {
        if (!hasStarted || examResult || !course) return;

        const timer = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    handleSubmitExam();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [hasStarted, examResult, course]);

    const fetchExamData = async () => {
        setIsLoading(true);
        try {
            // Fetch course details
            const courseData = await client.fetch(
                `*[_type == "course" && _id == $courseId][0]{
                    _id,
                    title
                }`,
                { courseId }
            );

            if (courseData) {
                // Fetch Exam Configuration
                const examData = await client.fetch(
                    `*[_type == "exam" && course._ref == $courseId][0]{
                        _id,
                        title,
                        duration,
                        passingScore,
                        questions
                    }`,
                    { courseId }
                );

                if (examData && examData.questions) {
                    setCourse({
                        ...courseData,
                        examDuration: examData.duration || 60,
                        passingScore: examData.passingScore || 70,
                        examTitle: examData.title
                    });

                    // Map Sanity questions to component interface
                    const mappedQuestions = examData.questions.map((q: any) => ({
                        _id: q._key,
                        question: q.question,
                        options: q.options,
                        correctAnswer: q.correctAnswer
                    }));

                    setQuestions(mappedQuestions);
                } else {
                    setCourse(courseData); // Set basic course data even if exam missing
                    setQuestions([]);
                }
            }
        } catch (error) {
            console.error('Error fetching exam:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleStartExam = () => {
        setHasStarted(true);
        if (course && course.examDuration) {
            setTimeRemaining(course.examDuration * 60);
        }
    };

    const handleSelectAnswer = (questionId: string, answerIndex: number) => {
        setSelectedAnswers(prev => ({
            ...prev,
            [questionId]: answerIndex
        }));
    };

    const handleSubmitExam = async () => {
        if (!currentUser || !course) return;

        setIsSubmitting(true);

        // Calculate score
        let correctCount = 0;
        const answers = questions.map(question => {
            const selectedAnswer = selectedAnswers[question._id];
            const isCorrect = selectedAnswer === question.correctAnswer;
            if (isCorrect) correctCount++;

            return {
                questionId: question._id,
                selectedAnswer: selectedAnswer ?? -1,
                isCorrect
            };
        });

        const percentage = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
        const passed = percentage >= (course.passingScore || 70);

        const result: ExamResult = {
            score: correctCount,
            percentage,
            passed,
            answers
        };

        // Create certificate / record result in Sanity
        try {
            // 1. Create/Update Enrollment Status with writeClient
            const enrollmentQuery = `*[_type == "enrollment" && student._ref == $studentId && course._ref == $courseId][0]._id`;
            const enrollmentId = await client.fetch(enrollmentQuery, {
                studentId: currentUser._id,
                courseId: courseId
            });

            if (enrollmentId && passed) {
                // Update enrollment using writeClient
                await writeClient.patch(enrollmentId).set({
                    status: 'completed',
                    completedAt: new Date().toISOString(),
                    progress: 100,
                    finalGrade: percentage,
                    certificateIssued: true
                }).commit();

                // 2. Create Certificate (if passed)
                const existingCert = await client.fetch(
                    `*[_type == "certificate" && student._ref == $studentId && course._ref == $courseId][0]`,
                    { studentId: currentUser._id, courseId: courseId }
                );

                if (!existingCert) {
                    await writeClient.create({
                        _type: 'certificate',
                        student: { _type: 'reference', _ref: currentUser._id },
                        course: { _type: 'reference', _ref: courseId },
                        issueDate: new Date().toISOString(),
                        certificateCode: `CERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                        credentialId: `creds-${Date.now()}`
                    });
                }
            } else if (enrollmentId) {
                // Record attempt score even if failed
                await writeClient.patch(enrollmentId).set({
                    finalGrade: percentage
                }).commit();
            }

        } catch (error) {
            console.error("Error saving exam results:", error);
        }

        setExamResult(result);
        setIsSubmitting(false);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const currentQuestion = questions[currentQuestionIndex];
    const answeredCount = Object.keys(selectedAnswers).length;
    const progress = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading exam...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        window.location.href = '/lms/login';
        return null;
    }

    if (!course) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <p className="text-gray-600 dark:text-gray-400">Course not found.</p>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-2">Exam Not Available</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">There is no exam configured for this course yet.</p>
                    <Link to="/lms/dashboard" className="px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors">
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    // Exam Result View
    if (examResult) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 py-12 px-4">
                <div className="container mx-auto max-w-3xl">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="text-center mb-8">
                            {examResult.passed ? (
                                <div>
                                    <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
                                    </div>
                                    <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white mb-2">
                                        Congratulations! 🎉
                                    </h1>
                                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
                                        You passed the exam!
                                    </p>
                                </div>
                            ) : (
                                <div>
                                    <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <XCircle className="w-12 h-12 text-red-600 dark:text-red-400" />
                                    </div>
                                    <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white mb-2">
                                        Keep Trying!
                                    </h1>
                                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
                                        You didn't pass this time, but don't give up!
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Score Summary */}
                        <div className="grid md:grid-cols-3 gap-4 mb-8">
                            <div className="bg-slate-50 dark:bg-gray-700/50 rounded-xl p-6 text-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Your Score</p>
                                <p className="text-3xl font-bold text-navy-900 dark:text-white">{examResult.percentage}%</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-gray-700/50 rounded-xl p-6 text-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Passing Score</p>
                                <p className="text-3xl font-bold text-navy-900 dark:text-white">{course.passingScore}%</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-gray-700/50 rounded-xl p-6 text-center">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Correct Answers</p>
                                <p className="text-3xl font-bold text-navy-900 dark:text-white">{examResult.score}/{questions.length}</p>
                            </div>
                        </div>

                        {/* Review Answers */}
                        <div className="mb-8">
                            <h3 className="font-bold text-navy-900 dark:text-white mb-4">Answer Review</h3>
                            <div className="space-y-4">
                                {questions.map((question, index) => {
                                    const answer = examResult.answers.find(a => a.questionId === question._id);
                                    return (
                                        <div key={question._id} className={`p-4 rounded-lg border-2 ${answer?.isCorrect ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'}`}>
                                            <div className="flex items-start gap-3">
                                                {answer?.isCorrect ? (
                                                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                                                ) : (
                                                    <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                                )}
                                                <div className="flex-1">
                                                    <p className="font-semibold text-navy-900 dark:text-white mb-2">
                                                        {index + 1}. {question.question}
                                                    </p>
                                                    <p className="text-sm dark:text-gray-300">
                                                        <span className="font-medium">Your answer: </span>
                                                        <span className={answer?.isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
                                                            {answer?.selectedAnswer !== undefined && answer.selectedAnswer >= 0
                                                                ? question.options[answer.selectedAnswer]
                                                                : 'Not answered'}
                                                        </span>
                                                    </p>
                                                    {!answer?.isCorrect && (
                                                        <p className="text-sm mt-1 dark:text-gray-300">
                                                            <span className="font-medium">Correct answer: </span>
                                                            <span className="text-green-700 dark:text-green-400">
                                                                {question.options[question.correctAnswer]}
                                                            </span>
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            {examResult.passed ? (
                                <>
                                    <Link
                                        to="/certificates"
                                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors"
                                    >
                                        <Award className="w-5 h-5" />
                                        View Certificate
                                    </Link>
                                    <Link
                                        to="/lms/dashboard"
                                        className="flex-1 px-6 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold text-center rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        Back to Dashboard
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => {
                                            setExamResult(null);
                                            setSelectedAnswers({});
                                            setCurrentQuestionIndex(0);
                                            setHasStarted(false);
                                        }}
                                        className="flex-1 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors"
                                    >
                                        Retake Exam
                                    </button>
                                    <Link
                                        to={`/courses/${courseId}/learn`}
                                        className="flex-1 px-6 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold text-center rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        Review Course
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Start Screen
    if (!hasStarted) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 py-12 px-4">
                <div className="container mx-auto max-w-2xl">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="text-center mb-8">
                            <div className="w-20 h-20 bg-gold-100 dark:bg-gold-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Award className="w-10 h-10 text-gold-600 dark:text-gold-400" />
                            </div>
                            <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white mb-2">
                                {course.examTitle || 'Final Exam'}
                            </h1>
                            <p className="text-xl text-gray-600 dark:text-gray-400">
                                {course.title}
                            </p>
                        </div>

                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 mb-8">
                            <div className="flex gap-3">
                                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-900 dark:text-blue-300">
                                    <p className="font-semibold mb-2">Important Instructions:</p>
                                    <ul className="space-y-1 list-disc list-inside">
                                        <li>You have {course.examDuration} minutes to complete this exam</li>
                                        <li>The exam contains {questions.length} multiple-choice questions</li>
                                        <li>You need {course.passingScore}% to pass and earn your certificate</li>
                                        <li>Once started, the timer cannot be paused</li>
                                        <li>Make sure you have a stable internet connection</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-8">
                            <div className="bg-slate-50 dark:bg-gray-700/50 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <Clock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                                    <p className="font-semibold text-navy-900 dark:text-white">Duration</p>
                                </div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{course.examDuration} minutes</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-gray-700/50 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <Award className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                                    <p className="font-semibold text-navy-900 dark:text-white">Passing Score</p>
                                </div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{course.passingScore}%</p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            {/* Note: This assumes this route exists */}
                            <Link
                                to={`/courses/${courseId}/learn`}
                                className="flex-1 px-6 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold text-center rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                Review Course
                            </Link>
                            <button
                                onClick={handleStartExam}
                                className="flex-1 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors"
                            >
                                Start Exam
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Exam in Progress
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex flex-col">
            {/* Top Bar */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 sticky top-0 z-10">
                <div className="container mx-auto max-w-4xl flex items-center justify-between">
                    <div>
                        <h2 className="font-bold text-navy-900 dark:text-white">{course.title} - Final Exam</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Question {currentQuestionIndex + 1} of {questions.length}</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <Clock className={`w-5 h-5 ${timeRemaining < 300 ? 'text-red-500' : 'text-gray-600 dark:text-gray-400'}`} />
                            <span className={`font-mono text-lg font-bold ${timeRemaining < 300 ? 'text-red-600' : 'text-navy-900 dark:text-white'}`}>
                                {formatTime(timeRemaining)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 py-12 px-4">
                <div className="container mx-auto px-6 max-w-3xl">
                    {/* Progress */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <span>{answeredCount} of {questions.length} answered</span>
                            <span>{progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gold-500 transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    {/* Question */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
                        <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">
                            Question {currentQuestionIndex + 1}
                        </p>
                        <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-6">
                            {currentQuestion.question}
                        </h3>

                        <div className="space-y-3">
                            {currentQuestion.options.map((option, index) => {
                                const isSelected = selectedAnswers[currentQuestion._id] === index;
                                return (
                                    <button
                                        key={index}
                                        onClick={() => handleSelectAnswer(currentQuestion._id, index)}
                                        className={`w-full text-left p-4 rounded-lg border-2 transition-all ${isSelected
                                            ? 'border-gold-500 bg-gold-50 dark:bg-gold-900/20'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-gold-300 dark:hover:border-gold-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-gold-500 bg-gold-500' : 'border-gray-300 dark:border-gray-500'
                                                }`}>
                                                {isSelected && (
                                                    <div className="w-2 h-2 bg-white rounded-full" />
                                                )}
                                            </div>
                                            <span className={`font-medium ${isSelected ? 'text-gold-700 dark:text-gold-400' : 'text-gray-900 dark:text-gray-200'}`}>
                                                {option}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                            disabled={currentQuestionIndex === 0}
                            className="px-6 py-3 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>

                        {currentQuestionIndex === questions.length - 1 ? (
                            <button
                                onClick={handleSubmitExam}
                                disabled={isSubmitting || answeredCount < questions.length}
                                className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        Submit Exam
                                        <CheckCircle className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        ) : (
                            <button
                                onClick={() => setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))}
                                className="flex items-center gap-2 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors"
                            >
                                Next
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
