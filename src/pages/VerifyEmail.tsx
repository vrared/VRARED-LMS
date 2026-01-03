import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { verifyEmail } = useAuth();
    const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
    const [message, setMessage] = useState('Verifying your email address...');

    // Use a ref to prevent double-firing in strict mode
    const hasVerified = useRef(false);

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setStatus('error');
            setMessage('No verification token provided.');
            return;
        }

        if (hasVerified.current) return;
        hasVerified.current = true;

        const verify = async () => {
            try {
                await verifyEmail(token);
                setStatus('success');
                setMessage('Email verified successfully! Redirecting to login...');

                setTimeout(() => {
                    navigate('/lms/login', {
                        state: { message: 'Email verified! Please log in.' }
                    });
                }, 3000);
            } catch (error: any) {
                console.error(error);
                setStatus('error');
                setMessage(error.message || 'Verification failed. Link may be invalid or expired.');
            }
        };

        verify();
    }, [searchParams, verifyEmail, navigate]);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
                <div className="flex justify-center mb-6">
                    {status === 'verifying' && (
                        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
                        </div>
                    )}
                    {status === 'success' && (
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                        </div>
                    )}
                    {status === 'error' && (
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                            <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                        </div>
                    )}
                </div>

                <h1 className="text-2xl font-serif font-bold text-navy-900 dark:text-white mb-4">
                    {status === 'verifying' ? 'Verifying...' :
                        status === 'success' ? 'Email Verified' : 'Verification Failed'}
                </h1>

                <p className="text-gray-600 dark:text-gray-400 mb-8">
                    {message}
                </p>

                {status === 'error' && (
                    <button
                        onClick={() => navigate('/lms/login')}
                        className="px-6 py-2 bg-navy-900 text-white rounded-lg hover:bg-navy-800 transition-colors"
                    >
                        Go to Login
                    </button>
                )}
            </div>
        </div>
    );
}
