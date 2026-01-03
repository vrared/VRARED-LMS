import { useEffect, useState } from 'react';
import { Clock, AlertCircle } from 'lucide-react';

interface QuizTimerProps {
    durationMinutes: number;
    onTimeUp: () => void;
    isPaused?: boolean;
}

export default function QuizTimer({ durationMinutes, onTimeUp, isPaused = false }: QuizTimerProps) {
    const [timeLeft, setTimeLeft] = useState(durationMinutes * 60); // Convert to seconds

    useEffect(() => {
        if (isPaused || timeLeft <= 0) return;

        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    onTimeUp();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isPaused, onTimeUp, timeLeft]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const percentageLeft = (timeLeft / (durationMinutes * 60)) * 100;

    const getTimerColor = () => {
        if (percentageLeft > 50) return 'text-green-600';
        if (percentageLeft > 20) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getBarColor = () => {
        if (percentageLeft > 50) return 'bg-green-600';
        if (percentageLeft > 20) return 'bg-yellow-600';
        return 'bg-red-600';
    };

    return (
        <div className={`p-4 rounded-xl border-2 ${percentageLeft <= 20 ? 'bg-red-50 border-red-300 animate-pulse' : 'bg-white border-gray-200'
            }`}>
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Clock className={`w-5 h-5 ${getTimerColor()}`} />
                    <span className="font-semibold text-gray-700">Time Remaining</span>
                </div>
                <span className={`text-2xl font-bold ${getTimerColor()}`}>
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                    className={`h-2 rounded-full transition-all duration-1000 ${getBarColor()}`}
                    style={{ width: `${percentageLeft}%` }}
                />
            </div>

            {percentageLeft <= 20 && percentageLeft > 0 && (
                <div className="mt-2 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span className="font-medium">Hurry! Time is running out!</span>
                </div>
            )}
        </div>
    );
}
