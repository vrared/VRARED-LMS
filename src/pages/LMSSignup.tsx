import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { z } from 'zod';

const signupSchema = z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    phone: z.string().optional(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    agreeToTerms: z.boolean().refine(val => val === true, {
        message: "You must agree to the Terms and Conditions",
    }),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export default function LMSSignup() {
    const navigate = useNavigate();
    const { signup } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        agreeToTerms: false
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setFormErrors({});

        // Zod Validation
        const result = signupSchema.safeParse(formData);
        if (!result.success) {
            const formattedErrors: { [key: string]: string } = {};
            result.error.issues.forEach(issue => {
                formattedErrors[String(issue.path[0])] = issue.message;
            });
            setFormErrors(formattedErrors);
            return;
        }

        setIsSubmitting(true);

        try {
            await signup({
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password,
                role: 'student'
            });

            // Redirect to Email Verification Pending page
            navigate('/lms/verification-pending');

        } catch (error: any) {
            console.error('Signup error:', error);
            setError(error.message || 'Failed to create account. Please try again.');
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

                {/* Signup Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-serif font-bold text-navy-900 mb-2">Create Your Account</h2>
                        <p className="text-gray-600">Start your real estate learning journey</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.fullName}
                                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                placeholder="John Doe"
                                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-gold-500 ${formErrors.fullName ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {formErrors.fullName && <p className="text-xs text-red-500 mt-1">{formErrors.fullName}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="john@example.com"
                                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-gold-500 ${formErrors.email ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {formErrors.email && <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone Number (Optional)
                            </label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                placeholder="+233 24 123 4567"
                                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-gold-500 ${formErrors.phone ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {formErrors.phone && <p className="text-xs text-red-500 mt-1">{formErrors.phone}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Password <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                placeholder="••••••••"
                                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-gold-500 ${formErrors.password ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            <p className="text-xs text-gray-500 mt-1">At least 8 characters</p>
                            {formErrors.password && <p className="text-xs text-red-500 mt-1">{formErrors.password}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Confirm Password <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:border-gold-500 ${formErrors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {formErrors.confirmPassword && <p className="text-xs text-red-500 mt-1">{formErrors.confirmPassword}</p>}
                        </div>

                        <div className="flex items-start gap-2">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={formData.agreeToTerms}
                                onChange={(e) => setFormData({ ...formData, agreeToTerms: e.target.checked })}
                                className="mt-1"
                            />
                            <label htmlFor="terms" className="text-sm text-gray-600">
                                I agree to the{' '}
                                <Link to="/terms" className="text-gold-600 hover:text-gold-700 font-medium">
                                    Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link to="/privacy" className="text-gold-600 hover:text-gold-700 font-medium">
                                    Privacy Policy
                                </Link>
                            </label>
                        </div>
                        {formErrors.agreeToTerms && <p className="text-xs text-red-500 mt-1 text-center">{formErrors.agreeToTerms}</p>}


                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Already have an account?{' '}
                            <Link to="/lms/login" className="text-gold-600 hover:text-gold-700 font-medium">
                                Sign In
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
            </div>
        </div>
    );
}
