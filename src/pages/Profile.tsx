import { User, Mail, Phone, MapPin, Camera, Save, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { client, writeClient } from '../sanityClient';
import { useAuth } from '../contexts/AuthContext';

interface UserProfile {
    _id: string;
    fullName: string;
    email: string;
    phone?: string;
    location?: {
        city?: string;
        country?: string;
    };
    bio?: string;
    profileImage?: {
        asset: {
            url: string;
        };
    };
}

export default function Profile() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [userData, setUserData] = useState<UserProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Form state
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        city: '',
        country: '',
        bio: ''
    });

    useEffect(() => {
        document.title = 'My Profile | VRARED LMS';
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
                    _id,
                    fullName,
                    email,
                    phone,
                    location,
                    bio,
                    profileImage{
                        asset->{
                            _id,
                            url
                        }
                    }
                }`,
                { id: currentUser._id }
            );

            setUserData(data);
            setFormData({
                fullName: data?.fullName || '',
                phone: data?.phone || '',
                city: data?.location?.city || '',
                country: data?.location?.country || '',
                bio: data?.bio || ''
            });

        } catch (err) {
            console.error('Failed to fetch user profile:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!currentUser) return;

        setIsSaving(true);
        try {
            const updatedUser = await writeClient
                .patch(currentUser._id)
                .set({
                    fullName: formData.fullName,
                    phone: formData.phone,
                    location: {
                        city: formData.city,
                        country: formData.country
                    },
                    bio: formData.bio
                })
                .commit();

            console.log("Update successful", updatedUser);

            // Optimistically update local state immediately so UI reflects changes even if fetch is slow
            setUserData(prev => prev ? ({
                ...prev,
                fullName: formData.fullName,
                phone: formData.phone,
                location: {
                    city: formData.city,
                    country: formData.country
                },
                bio: formData.bio
            }) : null);

            setIsEditing(false);

            // Re-fetch in background to ensure consistency
            fetchUserData();
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to update profile. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file?.name) return;
        if (!currentUser) {
            alert("Session expired. Please login again.");
            return;
        }

        console.log("Starting upload for:", file.name);
        setIsUploading(true);

        try {
            // 1. Upload asset
            console.log("Uploading asset...");
            const asset = await writeClient.assets.upload('image', file, {
                contentType: file.type,
                filename: file.name
            });
            console.log("Asset uploaded:", asset);

            // 2. Patch user profile with new asset
            console.log("Patching user profile...");
            await writeClient
                .patch(currentUser._id)
                .set({
                    profileImage: {
                        _type: 'image',
                        asset: {
                            _type: 'reference',
                            _ref: asset._id
                        }
                    }
                })
                .commit();
            console.log("Profile patched.");

            // Optimistic Update
            setUserData(prev => prev ? ({
                ...prev,
                profileImage: { asset: { url: asset.url } }
            }) : null);

            alert("Profile picture updated successfully!");

            // 3. Refresh data
            await fetchUserData();

        } catch (error: any) {
            console.error('Upload failed details:', error);
            // More specific error message
            if (error.statusCode === 401 || error.statusCode === 403) {
                alert('Permission denied. Please check your login session or contact support.');
            } else {
                alert(`Failed to upload image: ${error.message || 'Unknown error'}`);
            }
        } finally {
            setIsUploading(false);
            // Reset input so selecting the same file works again if needed
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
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
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white mb-2">My Profile</h1>
                <p className="text-gray-600 dark:text-gray-400">Manage your personal information</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                {/* Header / Cover */}
                <div className="h-32 bg-navy-900 relative">
                    <div className="absolute -bottom-12 left-8">
                        <div className="relative group">
                            <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full p-1 shadow-lg">
                                <div className="w-full h-full bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500 overflow-hidden relative">
                                    {isUploading ? (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                                            <Loader2 className="w-8 h-8 text-white animate-spin" />
                                        </div>
                                    ) : null}

                                    {userData?.profileImage?.asset?.url ? (
                                        <img
                                            src={userData.profileImage.asset.url}
                                            alt={userData.fullName}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <User className="w-12 h-12" />
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="absolute bottom-0 right-0 p-2 bg-gold-500 text-white rounded-full shadow hover:bg-gold-600 transition-colors disabled:opacity-50"
                            >
                                <Camera className="w-4 h-4" />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileSelect}
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-16 pb-8 px-8">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-2xl font-bold text-navy-900 dark:text-white">{userData?.fullName || 'Student Name'}</h2>
                            <p className="text-gray-500 dark:text-gray-400">Student</p>
                        </div>
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${isEditing
                                ? 'bg-navy-900 text-white hover:bg-navy-800 dark:bg-white dark:text-navy-900 dark:hover:bg-gray-200'
                                : 'bg-slate-100 text-navy-900 hover:bg-slate-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600'
                                }`}
                        >
                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                        </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent outline-none"
                                    />
                                ) : (
                                    <div className="flex items-center gap-3 text-gray-900 dark:text-gray-100 p-3 bg-slate-50 dark:bg-gray-700/50 rounded-lg">
                                        <User className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                        {userData?.fullName || 'Not provided'}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                                <div className="flex items-center gap-3 text-gray-900 dark:text-gray-100 p-3 bg-slate-50 dark:bg-gray-700/50 rounded-lg opacity-70">
                                    <Mail className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                    {userData?.email || 'Not provided'}
                                    <span className="text-xs ml-auto bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300">Primary</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                                {isEditing ? (
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent outline-none"
                                    />
                                ) : (
                                    <div className="flex items-center gap-3 text-gray-900 dark:text-gray-100 p-3 bg-slate-50 dark:bg-gray-700/50 rounded-lg">
                                        <Phone className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                        {userData?.phone || 'Not provided'}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Location</label>
                                {isEditing ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            placeholder="City"
                                            value={formData.city}
                                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent outline-none"
                                        />
                                        <input
                                            placeholder="Country"
                                            value={formData.country}
                                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 text-gray-900 dark:text-gray-100 p-3 bg-slate-50 dark:bg-gray-700/50 rounded-lg">
                                        <MapPin className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                        {userData?.location?.city || userData?.location?.country
                                            ? `${userData.location?.city || ''}${userData.location?.city && userData.location?.country ? ', ' : ''}${userData.location?.country || ''}`
                                            : 'Not provided'}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                                {isEditing ? (
                                    <textarea
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        placeholder="Tell us a bit about yourself..."
                                        rows={4}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent outline-none resize-none"
                                    />
                                ) : (
                                    <div className="p-3 bg-slate-50 dark:bg-gray-700/50 rounded-lg text-gray-900 dark:text-gray-100 min-h-[100px]">
                                        {userData?.bio || 'No bio provided'}
                                    </div>
                                )}
                            </div>

                            {isEditing && (
                                <div className="pt-4">
                                    <button
                                        onClick={handleSave}
                                        disabled={isSaving}
                                        className="w-full py-3 bg-gold-500 text-navy-900 font-bold rounded-lg hover:bg-gold-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSaving ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-5 h-5" />
                                                Save Changes
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
