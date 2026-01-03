import { useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

interface QuizQuestionProps {
    question: {
        _id: string;
        questionText: string;
        questionType: string;
        options?: string[];
        correctAnswer: string;
        explanation?: string;
        points: number;
    };
    questionNumber: number;
    userAnswer?: string;
    showFeedback?: boolean;
    onAnswerChange: (questionId: string, answer: string) => void;
}

export default function QuizQuestion({
    question,
    questionNumber,
    userAnswer = '',
    showFeedback = false,
    onAnswerChange
}: QuizQuestionProps) {
    const [localAnswer, setLocalAnswer] = useState(userAnswer);

    const handleAnswerChange = (answer: string) => {
        setLocalAnswer(answer);
        onAnswerChange(question._id, answer);
    };

    const isCorrect = showFeedback && localAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();
    const isIncorrect = showFeedback && localAnswer && !isCorrect;

    return (
        <div className={`p-6 rounded-xl border ${showFeedback
                ? isCorrect
                    ? 'bg-green-50 border-green-300'
                    : isIncorrect
                        ? 'bg-red-50 border-red-300'
                        : 'border-gray-200'
                : 'bg-white border-gray-200'
            }`}>
            {/* Question Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3 flex-1">
                    <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {questionNumber}
                    </span>
                    <div className="flex-1">
                        <p className="text-lg font-semibold text-gray-900 mb-1">{question.questionText}</p>
                        <span className="text-sm text-gray-600">{question.points} point{question.points !== 1 ? 's' : ''}</span>
                    </div>
                </div>
                {showFeedback && (
                    <div>
                        {isCorrect ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : isIncorrect ? (
                            <XCircle className="w-6 h-6 text-red-600" />
                        ) : null}
                    </div>
                )}
            </div>

            {/* Answer Input Based on Type */}
            <div className="mt-4">
                {question.questionType === 'multiple_choice' && question.options && (
                    <div className="space-y-2">
                        {question.options.map((option, index) => (
                            <label
                                key={index}
                                className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${localAnswer === option
                                        ? showFeedback
                                            ? option === question.correctAnswer
                                                ? 'border-green-500 bg-green-50'
                                                : 'border-red-500 bg-red-50'
                                            : 'border-blue-500 bg-blue-50'
                                        : showFeedback && option === question.correctAnswer
                                            ? 'border-green-300 bg-green-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <input
                                    type="radio"
                                    name={`question-${question._id}`}
                                    value={option}
                                    checked={localAnswer === option}
                                    onChange={(e) => handleAnswerChange(e.target.value)}
                                    disabled={showFeedback}
                                    className="mr-3 w-5 h-5"
                                />
                                <span className={`font-medium ${showFeedback && option === question.correctAnswer ? 'text-green-700' : 'text-gray-900'
                                    }`}>
                                    {option}
                                </span>
                            </label>
                        ))}
                    </div>
                )}

                {question.questionType === 'true_false' && (
                    <div className="space-y-2">
                        {['true', 'false'].map((option) => (
                            <label
                                key={option}
                                className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${localAnswer === option
                                        ? showFeedback
                                            ? option === question.correctAnswer.toLowerCase()
                                                ? 'border-green-500 bg-green-50'
                                                : 'border-red-500 bg-red-50'
                                            : 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <input
                                    type="radio"
                                    name={`question-${question._id}`}
                                    value={option}
                                    checked={localAnswer === option}
                                    onChange={(e) => handleAnswerChange(e.target.value)}
                                    disabled={showFeedback}
                                    className="mr-3 w-5 h-5"
                                />
                                <span className="font-medium text-gray-900 capitalize">{option}</span>
                            </label>
                        ))}
                    </div>
                )}

                {question.questionType === 'short_answer' && (
                    <input
                        type="text"
                        value={localAnswer}
                        onChange={(e) => handleAnswerChange(e.target.value)}
                        disabled={showFeedback}
                        placeholder="Enter your answer..."
                        className={`w-full px-4 py-3 rounded-lg border-2 ${showFeedback
                                ? isCorrect
                                    ? 'border-green-500 bg-green-50'
                                    : 'border-red-500 bg-red-50'
                                : 'border-gray-300 focus:border-blue-500'
                            } disabled:bg-gray-100`}
                    />
                )}

                {question.questionType === 'essay' && (
                    <textarea
                        value={localAnswer}
                        onChange={(e) => handleAnswerChange(e.target.value)}
                        disabled={showFeedback}
                        placeholder="Write your answer here... (This will be manually graded)"
                        rows={6}
                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 resize-none disabled:bg-gray-100"
                    />
                )}

                {question.questionType === 'fill_blank' && (
                    <input
                        type="text"
                        value={localAnswer}
                        onChange={(e) => handleAnswerChange(e.target.value)}
                        disabled={showFeedback}
                        placeholder="Fill in the blank..."
                        className={`w-full px-4 py-3 rounded-lg border-2 ${showFeedback
                                ? isCorrect
                                    ? 'border-green-500 bg-green-50'
                                    : 'border-red-500 bg-red-50'
                                : 'border-gray-300 focus:border-blue-500'
                            } disabled:bg-gray-100`}
                    />
                )}
            </div>

            {/* Feedback/Explanation */}
            {showFeedback && question.explanation && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-semibold text-blue-900 mb-1">Explanation:</p>
                    <p className="text-sm text-blue-800">{question.explanation}</p>
                </div>
            )}

            {showFeedback && isIncorrect && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm font-semibold text-amber-900 mb-1">Correct Answer:</p>
                    <p className="text-sm text-amber-800">{question.correctAnswer}</p>
                </div>
            )}
        </div>
    );
}
