import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { z } from 'zod';

import { authRateLimiter } from '../utils/rateLimiter';

const loginSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required")
});

export default function LMSLogin() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [credentials, setCredentials] = useState({
        email: '',
        password: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setFormErrors({});

        // check Rate Limit
        const limitCheck = authRateLimiter.check('login_attempt');
        if (!limitCheck.allowed) {
            setError(`Too many attempts. Please wait ${limitCheck.waitTime} seconds.`);
            return;
        }

        // Zod Validation
        const result = loginSchema.safeParse(credentials);
        if (!result.success) {
            const formattedErrors: { email?: string; password?: string } = {};
            result.error.issues.forEach(issue => {
                if (issue.path[0] === 'email') formattedErrors.email = issue.message;
                if (issue.path[0] === 'password') formattedErrors.password = issue.message;
            });
            setFormErrors(formattedErrors);
            return;
        }

        setIsSubmitting(true);

        try {
            await login(credentials.email, credentials.password);

            // Redirect to LMS dashboard
            navigate('/lms/dashboard');

        } catch (error: any) {
            console.error('Login error:', error);
            setError(error.message || 'Failed to login. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center px-4 py-12">
            <div className="max-w-md w-full">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-block">
                        <h1 className="text-3xl font-serif font-bold text-white">VRARED</h1>
                        <p className="text-gold-400 text-sm">Learning Management System</p>
                    </Link>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-serif font-bold text-navy-900 mb-2">Welcome Back</h2>
                        <p className="text-gray-600">Sign in to continue your learning</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={credentials.email}
                                onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                                placeholder="john@example.com"
                                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-gold-500 ${formErrors.email ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {formErrors.email && <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Password
                            </label>
                            <input
                                type="password"
                                value={credentials.password}
                                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                placeholder="••••••••"
                                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-gold-500 ${formErrors.password ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {formErrors.password && <p className="text-xs text-red-500 mt-1">{formErrors.password}</p>}
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2">
                                <input type="checkbox" className="rounded" />
                                <span className="text-sm text-gray-600">Remember me</span>
                            </label>
                            <Link to="/lms/forgot-password" className="text-sm text-gold-600 hover:text-gold-700">
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Signing In...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Don't have an account?{' '}
                            <Link to="/lms/signup" className="text-gold-600 hover:text-gold-700 font-medium">
                                Create Account
                            </Link>
                        </p>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <p className="text-sm text-gray-500 text-center">
                            Are you a VRARED member?{' '}
                            <a href="https://vrared-mls.vercel.app" className="text-gold-600 hover:text-gold-700 font-medium">
                                Member Login →
                            </a>
                        </p>
                    </div>
                </div>

                {/* Info Box */}
                <div className="mt-6 bg-navy-800/50 rounded-xl p-4 border border-navy-700">
                    <p className="text-sm text-gray-300 text-center">
                        🎓 <strong className="text-white">Complete qualifying courses</strong> to become eligible for VRARED membership
                    </p>
                </div>
            </div>
        </div>
    );
}
