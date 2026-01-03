import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
    BookOpen, Trophy,
    TrendingUp, Search, Award,
    Settings as SettingsIcon, LogOut,
    Bell, User, Briefcase, Play, Menu, X
} from 'lucide-react';

export default function LMSLayout() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [studentName, setStudentName] = useState('Student');
    const location = useLocation();

    useEffect(() => {
        // Load mock/local user data for Header
        const userStr = localStorage.getItem('lms_user');
        if (userStr) {
            const user = JSON.parse(userStr);
            setStudentName(user.name);
        }

        // Close sidebar on route change (mobile)
        setIsSidebarOpen(false);
    }, [location.pathname]);

    const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-navy-900/50 z-20 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed lg:sticky top-0 left-0 z-30 h-screen w-64 bg-white border-r border-gray-200 
                transform transition-transform duration-300 ease-in-out flex flex-col
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-6 border-b border-gray-100">
                    <Link to="/dashboard" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-navy-900 to-navy-800 rounded-lg flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-gold-500" />
                        </div>
                        <span className="font-serif text-xl font-bold text-navy-900">VRARED <span className="text-gold-600">LMS</span></span>
                    </Link>
                </div>

                <div className="flex-1 overflow-y-auto py-6 px-4">
                    <nav className="space-y-1">
                        <Link
                            to="/dashboard"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${isActive('/dashboard') ? 'bg-navy-50 text-navy-900' : 'text-gray-600 hover:text-navy-900 hover:bg-slate-50'}`}
                        >
                            <TrendingUp className="w-5 h-5" />
                            Dashboard
                        </Link>
                        <Link
                            to="/courses"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${isActive('/courses') ? 'bg-navy-50 text-navy-900' : 'text-gray-600 hover:text-navy-900 hover:bg-slate-50'}`}
                        >
                            <Search className="w-5 h-5" />
                            Browse Courses
                        </Link>
                        <Link
                            to="/my-courses"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${isActive('/my-courses') ? 'bg-navy-50 text-navy-900' : 'text-gray-600 hover:text-navy-900 hover:bg-slate-50'}`}
                        >
                            <Play className="w-5 h-5" />
                            My Courses
                        </Link>
                        <Link
                            to="/certificates"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${isActive('/certificates') ? 'bg-navy-50 text-navy-900' : 'text-gray-600 hover:text-navy-900 hover:bg-slate-50'}`}
                        >
                            <Award className="w-5 h-5" />
                            My Certificates
                        </Link>
                    </nav>

                    <div className="mt-8">
                        <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Account</h3>
                        <nav className="space-y-1">
                            <Link
                                to="/profile"
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${isActive('/profile') ? 'bg-navy-50 text-navy-900' : 'text-gray-600 hover:text-navy-900 hover:bg-slate-50'}`}
                            >
                                <User className="w-5 h-5" />
                                Profile
                            </Link>
                            <Link
                                to="/settings"
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${isActive('/settings') ? 'bg-navy-50 text-navy-900' : 'text-gray-600 hover:text-navy-900 hover:bg-slate-50'}`}
                            >
                                <SettingsIcon className="w-5 h-5" />
                                Settings
                            </Link>
                        </nav>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100">
                    <button onClick={() => window.location.href = '/lms/login'} className="flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors w-full">
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content Wrapper */}
            <div className="flex-1 min-w-0 flex flex-col">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
                    <div className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setIsSidebarOpen(true)}
                                className="lg:hidden p-2 hover:bg-slate-50 rounded-lg text-gray-600"
                            >
                                <Menu className="w-6 h-6" />
                            </button>
                            <h1 className="text-xl font-bold text-navy-900 lg:hidden">
                                {location.pathname.includes('dashboard') ? 'Dashboard' :
                                    location.pathname.includes('courses') ? 'Courses' :
                                        location.pathname.includes('profile') ? 'Profile' :
                                            location.pathname.includes('settings') ? 'Settings' : 'VRARED LMS'}
                            </h1>
                            <div className="hidden lg:block relative max-w-md w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="w-64 pl-9 pr-4 py-2 bg-slate-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500 text-sm"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Notification Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowNotifications(!showNotifications)}
                                    className="p-2 hover:bg-gray-100 rounded-lg relative transition-colors focus:outline-none"
                                >
                                    <Bell className="w-5 h-5 text-gray-600" />
                                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                </button>

                                {showNotifications && (
                                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-bold text-navy-900">Notifications</h3>
                                            <button onClick={() => setShowNotifications(false)} className="text-xs text-gray-500 hover:text-navy-900">Mark all read</button>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                                <p className="text-sm text-navy-900 font-medium">Welcome to LMS!</p>
                                                <p className="text-xs text-gray-500 mt-1">Start your first course today.</p>
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-gray-100 text-center">
                                            <Link to="/settings" className="text-xs font-bold text-gold-600 hover:text-gold-700">Manage Notifications</Link>
                                        </div>
                                        <div className="fixed inset-0 z-[-1]" onClick={() => setShowNotifications(false)} />
                                    </div>
                                )}
                            </div>

                            <Link to="/profile" className="flex items-center gap-3 pl-4 border-l border-gray-200 hover:bg-gray-50 p-1 rounded-lg transition-colors">
                                <div className="w-8 h-8 bg-navy-900 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
                                    {studentName.charAt(0)}
                                </div>
                                <div className="hidden md:block text-left">
                                    <div className="text-sm font-bold text-navy-900 leading-none mb-1">{studentName}</div>
                                    <div className="text-xs text-gray-500">Student Account</div>
                                </div>
                            </Link>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
