import { useState } from 'react';
import { Upload, File, X, Loader2, AlertCircle } from 'lucide-react';
import { client } from '../../lib/sanity';

interface SubmitAssignmentProps {
    assignmentId: string;
    studentId: string;
    maxFileSize: number; // in MB
    allowedFileTypes: string[];
    dueDate?: string;
    onSubmit: () => void;
    onCancel: () => void;
}

export default function SubmitAssignment({
    assignmentId,
    studentId,
    maxFileSize,
    allowedFileTypes,
    dueDate,
    onSubmit,
    onCancel
}: SubmitAssignmentProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [textSubmission, setTextSubmission] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [uploadProgress, setUploadProgress] = useState(0);

    const isLate = dueDate ? new Date() > new Date(dueDate) : false;

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check file size
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > maxFileSize) {
            setError(`File size must be less than ${maxFileSize}MB`);
            return;
        }

        // Check file type
        const fileExt = file.name.split('.').pop()?.toLowerCase();
        if (allowedFileTypes.length > 0 && !allowedFileTypes.includes(fileExt || '')) {
            setError(`Only ${allowedFileTypes.join(', ')} files are allowed`);
            return;
        }

        setSelectedFile(file);
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedFile && !textSubmission.trim()) {
            setError('Please provide a file or text submission');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            let fileAsset = null;

            // Upload file if provided
            if (selectedFile) {
                setUploadProgress(30);
                fileAsset = await client.assets.upload('file', selectedFile, {
                    filename: selectedFile.name
                });
                setUploadProgress(70);
            }

            // Create submission document
            const submissionData: any = {
                _type: 'submission',
                assignment: {
                    _type: 'reference',
                    _ref: assignmentId
                },
                student: {
                    _type: 'reference',
                    _ref: studentId
                },
                status: 'pending',
                submittedAt: new Date().toISOString(),
                isLate
            };

            if (fileAsset) {
                submissionData.submittedFile = {
                    _type: 'file',
                    asset: {
                        _type: 'reference',
                        _ref: fileAsset._id
                    }
                };
            }

            if (textSubmission.trim()) {
                submissionData.textSubmission = textSubmission;
            }

            await client.create(submissionData);
            setUploadProgress(100);
            onSubmit();
        } catch (err) {
            console.error('Submission error:', err);
            setError('Failed to submit. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Submit Your Work</h3>

            {isLate && (
                <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-orange-800">
                        <p className="font-semibold">Late Submission</p>
                        <p>This assignment is past due. Late penalties may apply.</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* File Upload */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Upload File {allowedFileTypes.length > 0 && `(${allowedFileTypes.join(', ')})`}
                    </label>

                    {!selectedFile ? (
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <Upload className="w-10 h-10 text-gray-400 mb-2" />
                                <p className="text-sm text-gray-600">
                                    <span className="font-semibold">Click to upload</span> or drag and drop
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Max file size: {maxFileSize}MB
                                </p>
                            </div>
                            <input
                                type="file"
                                onChange={handleFileSelect}
                                className="hidden"
                                accept={allowedFileTypes.map(t => `.${t}`).join(',')}
                            />
                        </label>
                    ) : (
                        <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-center gap-3">
                                <File className="w-8 h-8 text-blue-600" />
                                <div>
                                    <p className="font-medium text-gray-900">{selectedFile.name}</p>
                                    <p className="text-sm text-gray-600">
                                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedFile(null)}
                                className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-600" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Text Submission (Alternative or Additional) */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Or Write Your Answer (Optional)
                    </label>
                    <textarea
                        value={textSubmission}
                        onChange={(e) => setTextSubmission(e.target.value)}
                        placeholder="Enter your answer or submission text here..."
                        rows={8}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                </div>

                {/* Upload Progress */}
                {isSubmitting && uploadProgress > 0 && (
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">Uploading...</span>
                            <span className="text-sm text-gray-600">{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full transition-all"
                                style={{ width: `${uploadProgress}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                        {error}
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting || (!selectedFile && !textSubmission.trim())}
                        className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Submitting...
                            </>
                        ) : (
                            'Submit Assignment'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
