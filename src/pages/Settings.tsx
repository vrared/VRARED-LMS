import { Link } from 'react-router-dom';
import {
    Bell, Lock, CreditCard, LogOut,
    User, Globe, HelpCircle, ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { client } from '../lib/sanity';
import AccessibilityPanel from '../components/accessibility/AccessibilityPanel';
import { useAuth } from '../contexts/AuthContext';

export default function Settings() {
    const { currentUser, isAuthenticated, isLoading: authLoading, logout } = useAuth();
    const [emailNotifs, setEmailNotifs] = useState({
        marketing: true,
        security: true,
        updates: false
    });

    const [userData, setUserData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        document.title = 'Account Settings | VRARED LMS';
        if (currentUser) {
            fetchUserData();
        }
    }, [currentUser]);

    const fetchUserData = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            const data = await client.fetch(
                `*[_type == "lmsStudent" && _id == $id][0]{
                    fullName,
                    email,
                    phone,
                    location,
                    accountStatus
                }`,
                { id: currentUser._id }
            );
            setUserData(data);
        } catch (err) {
            console.error('Failed to fetch user settings:', err);
        } finally {
            setIsLoading(false);
        }
    };

    if (authLoading || isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        window.location.href = '/lms/login';
        return null;
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-navy-100 dark:bg-navy-800 text-navy-600 dark:text-navy-300 rounded-xl">
                    <User className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white">Settings & Preferences</h1>
                    <p className="text-gray-600 dark:text-gray-400">Manage your account settings and preferences</p>
                </div>
            </div>

            <div className="grid gap-6">
                {/* 1. Account & Profile (Live Data) */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center gap-4">
                        <div className="p-2 bg-navy-50 dark:bg-navy-900/30 text-navy-900 dark:text-white rounded-lg">
                            <User className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">Account</h2>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        <Link to="/profile" className="block p-6 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="font-medium text-navy-900 dark:text-white">Personal Information</div>
                                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gold-500" />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1">Full Name</label>
                                    <div className="font-semibold text-navy-900 dark:text-white">{userData?.fullName || currentUser?.fullName || 'Not provided'}</div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1">Email</label>
                                    <div className="text-gray-700 dark:text-gray-300">{userData?.email || currentUser?.email || 'Not provided'}</div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1">Phone</label>
                                    <div className="text-gray-700 dark:text-gray-300">{userData?.phone || 'Not provided'}</div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide block mb-1">Location</label>
                                    <div className="text-gray-700 dark:text-gray-300">
                                        {userData?.location ?
                                            `${userData.location.city || ''}, ${userData.location.country || ''}` :
                                            'Not provided'
                                        }
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 text-sm text-gold-600 font-medium group-hover:text-gold-700">
                                Edit Profile Information →
                            </div>
                        </Link>

                        <div className="flex items-center justify-between p-6">
                            <div className="flex items-center gap-3">
                                <Globe className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                <div>
                                    <div className="font-medium text-navy-900 dark:text-white">Language</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">English (UK)</div>
                                </div>
                            </div>
                            <button className="text-gold-600 text-sm font-semibold hover:text-gold-700">Change</button>
                        </div>
                    </div>
                </div>

                {/* 2. Payment & Order History */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center gap-4">
                        <div className="p-2 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
                            <CreditCard className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">Payments & Orders</h2>
                    </div>
                    <div className="p-6">
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">Order History</h3>
                                <span className="text-xs text-gray-500 dark:text-gray-400">Showing last 5 orders</span>
                            </div>
                            <div className="bg-slate-50 dark:bg-gray-700/30 rounded-lg border border-slate-200 dark:border-gray-600 overflow-hidden">
                                {/* Real empty state because no order system yet */}
                                <div className="p-8 text-center">
                                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 mb-3">
                                        <CreditCard className="w-6 h-6" />
                                    </div>
                                    <p className="text-gray-900 dark:text-white font-medium">No orders yet</p>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">When you purchase a course, it will appear here.</p>
                                    <Link to="/courses" className="text-gold-600 hover:text-gold-700 text-sm font-semibold">
                                        Browse Courses →
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">Payment Methods</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Securely manage your saved cards for faster checkout.</p>
                            <div className="bg-slate-50 dark:bg-gray-700/30 rounded-lg border border-dashed border-slate-300 dark:border-gray-600 p-6 text-center">
                                <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">No payment methods saved.</p>
                                <button className="text-gold-600 text-sm font-semibold hover:text-gold-700 flex items-center gap-1 mx-auto">
                                    + Add New Card
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Notifications */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center gap-4">
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                            <Bell className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">Notifications</h2>
                    </div>
                    <div className="p-6 space-y-4">
                        <label className="flex items-center justify-between cursor-pointer">
                            <div>
                                <div className="font-medium text-navy-900 dark:text-white">Course Updates</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">Receive emails about your course progress</div>
                            </div>
                            <input
                                type="checkbox"
                                checked={emailNotifs.marketing}
                                onChange={(e) => setEmailNotifs({ ...emailNotifs, marketing: e.target.checked })}
                                className="w-5 h-5 text-gold-500 rounded focus:ring-gold-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                            />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer">
                            <div>
                                <div className="font-medium text-navy-900 dark:text-white">New Courses & Offers</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">Get notified about new content and discounts</div>
                            </div>
                            <input
                                type="checkbox"
                                checked={emailNotifs.updates}
                                onChange={(e) => setEmailNotifs({ ...emailNotifs, updates: e.target.checked })}
                                className="w-5 h-5 text-gold-500 rounded focus:ring-gold-500 border-gray-300 dark:border-gray-600 dark:bg-gray-700"
                            />
                        </label>
                    </div>
                </div>

                {/* 4. Security */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center gap-4">
                        <div className="p-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg">
                            <Lock className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">Security</h2>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="font-medium text-navy-900 dark:text-white">Password</div>
                            <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium text-sm transition-colors">
                                Change Password
                            </button>
                        </div>
                    </div>
                </div>


                {/* Developer / Admin Tools (Conditional in real app) */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gold-200 dark:border-gold-900/30 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center gap-4 bg-gold-50 dark:bg-gold-900/10">
                        <div className="p-2 bg-gold-100 dark:bg-gold-900/30 text-gold-700 dark:text-gold-400 rounded-lg">
                            <Lock className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-navy-900 dark:text-white">Developer Tools</h2>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-medium text-navy-900 dark:text-white">Seed Exam Data</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">Generate a sample exam for testing</div>
                            </div>
                            <button
                                onClick={async () => {
                                    if (confirm('Create sample exam? This will add data to Sanity.')) {
                                        try {
                                            // 1. Get a course
                                            const course = await client.fetch(`*[_type=="course"][0]`);
                                            if (!course) {
                                                alert('No course found. Create a course first.');
                                                return;
                                            }
                                            // 2. Import writeClient locally to avoid heavy payload if possible, or use from import
                                            const { writeClient } = await import('../sanityClient');

                                            // 3. Create Exam
                                            const existingExam = await client.fetch(`*[_type=="exam" && course._ref==$id][0]`, { id: course._id });
                                            if (existingExam) {
                                                alert('Exam already exists for this course.');
                                                return;
                                            }

                                            await writeClient.create({
                                                _type: 'exam',
                                                title: 'Final Certification Exam',
                                                course: { _type: 'reference', _ref: course._id },
                                                duration: 45,
                                                passingScore: 70,
                                                questions: [
                                                    {
                                                        _key: 'q1',
                                                        question: 'What is the primary function of a Land Title Registry?',
                                                        options: ['To tax land owners', 'To provide conclusive evidence of title', 'To sell government land', 'To resolve family disputes'],
                                                        correctAnswer: 1
                                                    },
                                                    {
                                                        _key: 'q2',
                                                        question: 'Which Act governs land administration in Ghana?',
                                                        options: ['Land Act, 2020 (Act 1036)', 'Real Estate Act 1990', 'Housing Act 2015', 'Property Law 2010'],
                                                        correctAnswer: 0
                                                    }
                                                ]
                                            });
                                            alert('Sample exam created for course: ' + course.title);
                                        } catch (e) {
                                            console.error(e);
                                            alert('Failed to seed data: ' + e);
                                        }
                                    }
                                }}
                                className="px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white font-bold rounded-lg transition-colors text-sm"
                            >
                                Generate Sample Exam
                            </button>
                        </div>
                    </div>
                </div>

                {/* Accessibility Settings */}
                <div className="mt-6">
                    <AccessibilityPanel />
                </div>

                {/* 5. Support & Danger Zone */}
                <div className="grid md:grid-cols-2 gap-6">
                    <button className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow text-left flex items-center gap-4">
                        <div className="p-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-lg">
                            <HelpCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="font-bold text-navy-900 dark:text-white">Help & Support</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Get help with your courses</div>
                        </div>
                    </button>

                    <button
                        onClick={logout}
                        className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-red-100 dark:border-red-900/30 shadow-sm hover:shadow-md transition-shadow text-left flex items-center gap-4 group"
                    >
                        <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg group-hover:bg-red-100 dark:group-hover:bg-red-900/50 transition-colors">
                            <LogOut className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="font-bold text-red-700 dark:text-red-400">Sign Out</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Log out of your account</div>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}
