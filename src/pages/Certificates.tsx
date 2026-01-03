import { Download, Share2, Calendar, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { client } from '../lib/sanity';

interface Certificate {
    _id: string;
    issueDate: string;
    grade: number;
    certificateId: string;
    course: {
        title: string;
    };
    file?: {
        asset: {
            url: string;
        };
    };
}

export default function Certificates() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        document.title = 'My Certificates | VRARED LMS';
        if (isAuthenticated && currentUser) {
            fetchCertificates();
        }
    }, [isAuthenticated, currentUser]);

    const fetchCertificates = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            const data = await client.fetch(`
                *[_type == "certificate" && student._ref == $studentId] | order(issueDate desc) {
                    _id,
                    issueDate,
                    grade,
                    certificateId,
                    course->{
                        title
                    },
                    file{
                        asset->{
                            url
                        }
                    }
                }
            `, { studentId: currentUser._id });

            setCertificates(data);
        } catch (error) {
            console.error('Error fetching certificates:', error);
            setCertificates([]);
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

    if (!isAuthenticated || !currentUser) {
        window.location.href = '/lms/login';
        return null;
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center gap-4">
                <div className="p-3 bg-gold-100 text-gold-600 rounded-xl dark:bg-yellow-900/30 dark:text-yellow-500">
                    <Award className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="font-serif text-3xl font-bold text-navy-900 dark:text-white">My Certificates</h1>
                    <p className="text-gray-600 dark:text-gray-400">Official credentials earned from VRARED Academy</p>
                </div>
            </div>

            {certificates.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-700">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                        <Award className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">No Certificates Yet</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                        Complete courses and pass the final exams to earn your professional certificates.
                    </p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-6">
                    {certificates.map((cert) => (
                        <div key={cert._id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow group">
                            {/* Certificate Preview Area */}
                            <div className="h-48 bg-navy-900 relative p-6 flex flex-col items-center justify-center text-center border-b border-gray-100 dark:border-gray-700 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                                <div className="absolute inset-0 bg-gradient-to-br from-navy-900/90 to-navy-800/90"></div>
                                <div className="relative z-10 w-full border-4 border-double border-gold-500/30 h-full flex flex-col items-center justify-center p-4">
                                    <Award className="w-12 h-12 text-gold-400 mb-2" />
                                    <div className="font-serif font-bold text-white text-lg leading-tight mb-1">{cert.course.title}</div>
                                    <div className="text-gold-200 text-xs uppercase tracking-widest">Certificate of Completion</div>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                        <Calendar className="w-4 h-4" />
                                        Issued: {new Date(cert.issueDate).toLocaleDateString()}
                                    </div>
                                    {cert.grade && (
                                        <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold px-2 py-1 rounded">
                                            Grade: {cert.grade}%
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => cert.file?.asset?.url ? window.open(cert.file.asset.url, '_blank') : alert('Certificate generating...')}
                                        className="flex items-center justify-center gap-2 px-4 py-2 bg-navy-50 dark:bg-navy-900/50 text-navy-900 dark:text-white rounded-lg hover:bg-navy-100 dark:hover:bg-navy-900 transition-colors font-semibold text-sm"
                                    >
                                        <Download className="w-4 h-4" />
                                        Download PDF
                                    </button>
                                    <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-semibold text-sm">
                                        <Share2 className="w-4 h-4" />
                                        Share
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
