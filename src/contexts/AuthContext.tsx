import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { client, writeClient } from '../sanityClient';
import bcrypt from 'bcryptjs';

interface User {
    _id: string;
    _type: 'student' | 'instructor';
    fullName: string;
    email: string;
    role: 'student' | 'instructor' | 'admin';
    profileImage?: string;
    enrolledCourses?: string[];
    totalPoints?: number;
    level?: number;
}

interface AuthContextType {
    currentUser: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (userData: SignupData) => Promise<void>;
    logout: () => void;
    updateUser: (userData: Partial<User>) => Promise<void>;
    verifyEmail: (token: string) => Promise<boolean>;
    requestPasswordReset: (email: string) => Promise<void>;
    resetPassword: (token: string, password: string) => Promise<boolean>;
}

interface SignupData {
    fullName: string;
    email: string;
    password: string;
    role: 'student' | 'instructor';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for existing session on mount
        checkExistingSession();
    }, []);

    const checkExistingSession = async () => {
        setIsLoading(true);
        try {
            // Check localStorage for session token
            const sessionToken = localStorage.getItem('lms_session_token');
            const userId = localStorage.getItem('lms_user_id');

            if (sessionToken && userId) {
                // Verify session is still valid
                const user = await client.fetch(
                    `*[_type == "lmsStudent" && _id == $userId][0]{
                        _id,
                        _type,
                        fullName,
                        email,
                        role,
                        profileImage,
                        enrolledCourses,
                        totalPoints,
                        level
                    }`,
                    { userId }
                );

                if (user) {
                    setCurrentUser(user);
                } else {
                    // Session invalid, clear storage
                    clearSession();
                }
            }
        } catch (error) {
            console.error('Session check failed:', error);
            clearSession();
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        try {
            // Query for user by email
            const user = await client.fetch(
                `*[_type == "lmsStudent" && email == $email][0]{
                    _id,
                    _type,
                    fullName,
                    email,
                    passwordHash,
                    role,
                    profileImage,
                    enrolledCourses,
                    totalPoints,
                    level,
                    accountStatus
                }`,
                { email: email.toLowerCase() }
            );

            if (!user) {
                throw new Error('Invalid email or password');
            }

            if (user.accountStatus === 'suspended') {
                throw new Error('Your account has been suspended. Please contact support.');
            }

            if (user.accountStatus === 'pending') {
                throw new Error('Please verify your email address before logging in.');
            }

            // Verify password using bcrypt
            let passwordMatch = false;
            if (user.passwordHash) {
                // Check if hash starts with $2 (bcrypt prefix)
                if (user.passwordHash.startsWith('$2')) {
                    passwordMatch = await bcrypt.compare(password, user.passwordHash);
                } else {
                    // Fallback for legacy base64 if user.passwordHash looks like base64
                    try {
                        if (atob(user.passwordHash) === password) {
                            passwordMatch = true;
                            // TODO: Upgrade to bcrypt here if needed
                        }
                    } catch (e) {
                        // ignore
                    }
                }
            }

            if (!passwordMatch) {
                throw new Error('Invalid email or password');
            }

            // Create session
            const sessionToken = generateSessionToken();
            localStorage.setItem('lms_session_token', sessionToken);
            localStorage.setItem('lms_user_id', user._id);
            localStorage.setItem('lmsStudentId', user._id); // Legacy support

            // Remove password from user object
            const { passwordHash: _, ...userWithoutPassword } = user;
            setCurrentUser(userWithoutPassword);

            // Log login activity using writeClient
            await writeClient.create({
                _type: 'userActivity',
                user: { _ref: user._id },
                action: 'login',
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    };

    const signup = async (userData: SignupData) => {
        try {
            // Check if email already exists
            const existingUser = await client.fetch(
                `*[_type == "lmsStudent" && email == $email][0]`,
                { email: userData.email.toLowerCase() }
            );

            if (existingUser) {
                throw new Error('Email already registered');
            }

            // Hash password with bcrypt
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(userData.password, salt);
            const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

            // Use writeClient for creation
            await writeClient.create({
                _type: 'lmsStudent',
                fullName: userData.fullName,
                email: userData.email.toLowerCase(),
                passwordHash: hashedPassword,
                role: userData.role,
                enrolledCourses: [],
                totalPoints: 0,
                level: 1,
                accountStatus: 'pending',
                verificationToken: verificationToken,
                createdAt: new Date().toISOString()
            });

            // Send Verification Email
            // This expects a Vercel Serverless Function at /api/send-verification
            const verificationLink = `${window.location.origin}/lms/verify-email?token=${verificationToken}`;
            console.log(`[DEV ONLY] Verification Link: ${verificationLink}`);

            try {
                await fetch('/api/send-verification', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: userData.email,
                        token: verificationToken,
                        name: userData.fullName
                    })
                });
            } catch (err) {
                console.warn('Failed to send verification email (API might not be running locally):', err);
            }

            // Do NOT login automatically.
        } catch (error) {
            console.error('Signup failed:', error);
            throw error;
        }
    };

    const verifyEmail = async (token: string) => {
        try {
            const user = await client.fetch(
                `*[_type == "lmsStudent" && verificationToken == $token][0]`,
                { token } as any
            );

            if (!user) {
                throw new Error('Invalid or expired verification token');
            }

            await writeClient
                .patch(user._id)
                .set({
                    accountStatus: 'active',
                    verificationToken: null // Clear token
                })
                .commit();

            return true;
        } catch (error) {
            console.error('Verification failed:', error);
            throw error;
        }
    };

    const requestPasswordReset = async (email: string) => {
        try {
            const user = await client.fetch(
                `*[_type == "lmsStudent" && email == $email][0]`,
                { email: email.toLowerCase() }
            );

            if (!user) {
                // Determine whether to throw or fail silently (security best practice sometimes fails silently)
                // For UX, we might want to say "If an account exists..."
                return;
            }

            const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
            const resetLink = `${window.location.origin}/lms/reset-password?token=${resetToken}`;
            const expiry = new Date(Date.now() + 3600000).toISOString(); // 1 hour

            await writeClient
                .patch(user._id)
                .set({
                    resetToken: resetToken,
                    resetTokenExpiry: expiry
                })
                .commit();

            console.log(`[DEV ONLY] Reset Link: ${resetLink}`);

            try {
                await fetch('/api/send-password-reset', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: user.email,
                        resetLink: resetLink,
                        name: user.fullName
                    })
                });
            } catch (err) {
                console.warn('Failed to send reset email:', err);
            }

        } catch (error) {
            console.error('Password reset request failed:', error);
            throw error;
        }
    };

    const resetPassword = async (token: string, newPassword: string) => {
        try {
            const user = await client.fetch(
                `*[_type == "lmsStudent" && resetToken == $token][0]`,
                { token } as any
            );

            if (!user) {
                throw new Error('Invalid or expired reset token');
            }

            if (user.resetTokenExpiry && new Date(user.resetTokenExpiry) < new Date()) {
                throw new Error('Reset link has expired');
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(newPassword, salt);

            await writeClient
                .patch(user._id)
                .set({
                    passwordHash: hashedPassword,
                    resetToken: null,
                    resetTokenExpiry: null
                })
                .commit();

            return true;
        } catch (error) {
            console.error('Reset password failed:', error);
            throw error;
        }
    };

    const logout = () => {
        clearSession();
        setCurrentUser(null);
    };

    const updateUser = async (userData: Partial<User>) => {
        if (!currentUser) return;

        try {
            // Use writeClient for updates
            await writeClient
                .patch(currentUser._id)
                .set(userData)
                .commit();

            setCurrentUser(prev => prev ? { ...prev, ...userData } : null);
        } catch (error) {
            console.error('Update user failed:', error);
            throw error;
        }
    };

    const clearSession = () => {
        localStorage.removeItem('lms_session_token');
        localStorage.removeItem('lms_user_id');
        localStorage.removeItem('lmsStudentId');
        localStorage.removeItem('lmsStudentName');
        localStorage.removeItem('lmsStudentEmail');
        localStorage.removeItem('userType');
        localStorage.removeItem('lms_user');
    };

    const generateSessionToken = () => {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    };

    const value: AuthContextType = {
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        login,
        signup,
        logout,
        updateUser,
        verifyEmail,
        requestPasswordReset,
        resetPassword
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

// Protected Route wrapper component
export function RequireAuth({ children }: { children: ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth();
    const [showLoading, setShowLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setShowLoading(false), 500);
        return () => clearTimeout(timer);
    }, []);

    if (isLoading || (showLoading && !isAuthenticated)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        window.location.href = '/lms/login';
        return null;
    }

    return <>{children}</>;
}
