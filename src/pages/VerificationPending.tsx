import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';

export default function VerificationPending() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
                <div className="w-16 h-16 bg-gold-100 dark:bg-gold-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Mail className="w-8 h-8 text-gold-600 dark:text-gold-500" />
                </div>

                <h1 className="text-2xl font-serif font-bold text-navy-900 dark:text-white mb-4">
                    Verify your email
                </h1>

                <p className="text-gray-600 dark:text-gray-400 mb-8">
                    We've sent a verification link to your email address. Please check your inbox (and spam folder) and click the link to activate your account.
                </p>

                <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 p-4 rounded-lg text-sm mb-6">
                    <strong>Note for Testing:</strong> Since this is a demo environment, please check the browser console logs for the verification link.
                </div>

                <Link
                    to="/lms/login"
                    className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700 font-medium"
                >
                    Back to Login <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    );
}
