import { useState, useEffect } from 'react';
import { client, writeClient } from '../sanityClient';
import { migrateStudentToMember } from '../utils/accountMigration';
import { X, Award, CheckCircle, ArrowRight } from 'lucide-react';

interface ApplyForMembershipProps {
    studentId: string;
}

export default function ApplyForMembership({ studentId }: ApplyForMembershipProps) {
    const [isEligible, setIsEligible] = useState(false);
    const [qualifyingCourses, setQualifyingCourses] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        businessName: '',
        licenseNumber: '',
        officeAddress: '',
        city: '',
        region: '',
        membershipType: 'agent' as 'agent' | 'broker',
        newPassword: '',
        confirmPassword: '',
        agreeToTerms: false
    });

    useEffect(() => {
        checkEligibility();
    }, [studentId]);

    const checkEligibility = async () => {
        try {
            const student = await client.fetch(
                `*[_type == "lmsStudent" && _id == $studentId][0]{
                    eligibleForMembership,
                    qualifyingCourses[]->{
                        title,
                        membershipType,
                        certificate {
                            certificateName
                        }
                    }
                }`,
                { studentId }
            );

            if (student && student.eligibleForMembership) {
                setIsEligible(true);
                setQualifyingCourses(student.qualifyingCourses || []);
            }
        } catch (error) {
            console.error('Error checking eligibility:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.businessName || !formData.licenseNumber || !formData.officeAddress) {
            setError('Please fill in all required fields');
            return;
        }

        if (formData.newPassword.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (!formData.agreeToTerms) {
            setError('Please agree to the membership terms');
            return;
        }

        setIsSubmitting(true);

        try {
            // Hash the new password
            const passwordHash = btoa(formData.newPassword); // Replace with proper hashing

            // Call migration function
            const result = await migrateStudentToMember(studentId, {
                businessName: formData.businessName,
                licenseNumber: formData.licenseNumber,
                officeAddress: `${formData.officeAddress}, ${formData.city}, ${formData.region}`,
                membershipType: formData.membershipType,
                newPassword: passwordHash
            });

            if (result.success) {
                setSuccess(true);
                // Clear localStorage
                localStorage.removeItem('lmsStudentId');
                localStorage.removeItem('lmsStudentName');
                localStorage.removeItem('lmsStudentEmail');
                localStorage.removeItem('userType');

                // Show success message, then redirect to MLS login
                setTimeout(() => {
                    window.location.href = 'https://vrared-mls.vercel.app?newMember=true';
                }, 3000);
            } else {
                setError(result.message || 'Failed to submit application');
            }
        } catch (error: any) {
            setError('An error occurred. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isEligible) {
        return null; // Don't show button if not eligible
    }

    return (
        <>
            {/* Apply for Membership Button */}
            <div className="bg-gradient-to-r from-gold-500 to-gold-400 rounded-2xl p-6 shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                        <Award className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-navy-950 mb-1">You're Eligible for VRARED Membership!</h3>
                        <p className="text-navy-800 text-sm">
                            You've completed a qualifying course. Take the next step in your real estate career.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-6 py-3 bg-navy-950 text-gold-400 font-bold rounded-lg hover:bg-navy-900 transition-colors flex items-center gap-2"
                    >
                        Apply Now
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>

                {qualifyingCourses.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-navy-900/20">
                        <p className="text-sm text-navy-800 mb-2">Qualifying Courses Completed:</p>
                        <div className="flex flex-wrap gap-2">
                            {qualifyingCourses.map((course, idx) => (
                                <span key={idx} className="px-3 py-1 bg-white/50 text-navy-950 text-xs font-medium rounded-full flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3" />
                                    {course.title}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Application Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl max-w-2xl w-full my-8">
                        {success ? (
                            // Success State
                            <div className="p-8 text-center">
                                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle className="w-12 h-12 text-green-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-navy-900 mb-2">Application Submitted!</h3>
                                <p className="text-gray-600 mb-6">
                                    Your membership application has been submitted successfully. An admin will review it shortly.
                                </p>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                                    <h4 className="font-semibold text-navy-900 mb-2">What Happens Next:</h4>
                                    <ul className="space-y-2 text-sm text-gray-700">
                                        <li className="flex items-start gap-2">
                                            <span className="text-blue-600 mt-0.5">1.</span>
                                            <span>Admin reviews your application (usually within 24-48 hours)</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-blue-600 mt-0.5">2.</span>
                                            <span>You'll receive an email with your new member login credentials</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-blue-600 mt-0.5">3.</span>
                                            <span>Your current LMS login will stop working</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-blue-600 mt-0.5">4.</span>
                                            <span>Use new credentials to access both MLS and LMS</span>
                                        </li>
                                    </ul>
                                </div>
                                <p className="text-sm text-gray-500 mt-4">
                                    Redirecting to member portal in 3 seconds...
                                </p>
                            </div>
                        ) : (
                            // Application Form
                            <>
                                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-2xl font-bold text-navy-900">Apply for VRARED Membership</h3>
                                        <p className="text-gray-600 text-sm mt-1">Complete the form below to become a member</p>
                                    </div>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                                    {error && (
                                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                                            {error}
                                        </div>
                                    )}

                                    {/* Membership Type */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Membership Type <span className="text-red-500">*</span>
                                        </label>
                                        <div className="grid grid-cols-2 gap-4">
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, membershipType: 'agent' })}
                                                className={`p-4 border-2 rounded-lg transition-all ${formData.membershipType === 'agent'
                                                        ? 'border-gold-500 bg-gold-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <h4 className="font-bold text-navy-900">Agent</h4>
                                                <p className="text-xs text-gray-600 mt-1">Real Estate Agent</p>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, membershipType: 'broker' })}
                                                className={`p-4 border-2 rounded-lg transition-all ${formData.membershipType === 'broker'
                                                        ? 'border-gold-500 bg-gold-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <h4 className="font-bold text-navy-900">Broker</h4>
                                                <p className="text-xs text-gray-600 mt-1">Real Estate Broker</p>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Business Information */}
                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-navy-900">Business Information</h4>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Business Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.businessName}
                                                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                                                placeholder="Adaze Real Estate Ltd"
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                License Number <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.licenseNumber}
                                                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                                                placeholder="GH-RE-12345"
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Office Address <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={formData.officeAddress}
                                                onChange={(e) => setFormData({ ...formData, officeAddress: e.target.value })}
                                                placeholder="123 Main Street"
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    City <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.city}
                                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                    placeholder="Ho"
                                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Region <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.region}
                                                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                                                    placeholder="Volta Region"
                                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* New Login Credentials */}
                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-navy-900">New Login Credentials</h4>
                                        <p className="text-sm text-gray-600">
                                            Your current LMS login will be replaced with these new member credentials.
                                        </p>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                New Password <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="password"
                                                value={formData.newPassword}
                                                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                                placeholder="••••••••"
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                                                required
                                                minLength={8}
                                            />
                                            <p className="text-xs text-gray-500 mt-1">At least 8 characters</p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Confirm New Password <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="password"
                                                value={formData.confirmPassword}
                                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                                placeholder="••••••••"
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-gold-500"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Terms */}
                                    <div className="flex items-start gap-2">
                                        <input
                                            type="checkbox"
                                            id="memberTerms"
                                            checked={formData.agreeToTerms}
                                            onChange={(e) => setFormData({ ...formData, agreeToTerms: e.target.checked })}
                                            className="mt-1"
                                            required
                                        />
                                        <label htmlFor="memberTerms" className="text-sm text-gray-600">
                                            I agree to the VRARED membership terms and conditions, and I understand that my current LMS login will be replaced with new member credentials.
                                        </label>
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setShowModal(false)}
                                            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="flex-1 px-6 py-3 bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 transition-colors disabled:opacity-50"
                                        >
                                            {isSubmitting ? 'Submitting...' : 'Submit Application'}
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
