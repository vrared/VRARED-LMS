import { useState, useEffect } from 'react';
import { Moon, Sun, Type, Contrast, Eye } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export default function AccessibilityPanel() {
    const { isDarkMode, toggleDarkMode } = useTheme();
    const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
    const [highContrast, setHighContrast] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        // Load saved preferences
        const savedFontSize = localStorage.getItem('fontSize') as any;
        const savedContrast = localStorage.getItem('highContrast');
        const savedMotion = localStorage.getItem('reducedMotion');

        if (savedFontSize) setFontSize(savedFontSize);
        if (savedContrast) setHighContrast(JSON.parse(savedContrast));
        if (savedMotion) setReducedMotion(JSON.parse(savedMotion));
    }, []);

    useEffect(() => {
        // Apply font size
        document.documentElement.classList.remove('text-normal', 'text-large', 'text-xlarge');
        document.documentElement.classList.add(`text-${fontSize}`);
        localStorage.setItem('fontSize', fontSize);
    }, [fontSize]);

    useEffect(() => {
        // Apply high contrast
        if (highContrast) {
            document.documentElement.classList.add('high-contrast');
        } else {
            document.documentElement.classList.remove('high-contrast');
        }
        localStorage.setItem('highContrast', JSON.stringify(highContrast));
    }, [highContrast]);

    useEffect(() => {
        // Apply reduced motion
        if (reducedMotion) {
            document.documentElement.classList.add('reduce-motion');
        } else {
            document.documentElement.classList.remove('reduce-motion');
        }
        localStorage.setItem('reducedMotion', JSON.stringify(reducedMotion));
    }, [reducedMotion]);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Eye className="w-6 h-6" />
                Accessibility Settings
            </h2>

            <div className="space-y-6">
                {/* Dark Mode */}
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="flex items-center gap-3">
                        {isDarkMode ? (
                            <Moon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        ) : (
                            <Sun className="w-6 h-6 text-yellow-600" />
                        )}
                        <div>
                            <p className="font-semibold text-gray-900 dark:text-white">Dark Mode</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Reduce eye strain in low light
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={toggleDarkMode}
                        className={`relative w-14 h-8 rounded-full transition-colors ${isDarkMode ? 'bg-blue-600' : 'bg-gray-300'
                            }`}
                        aria-label="Toggle dark mode"
                    >
                        <div
                            className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${isDarkMode ? 'translate-x-7' : 'translate-x-1'
                                }`}
                        />
                    </button>
                </div>

                {/* Font Size */}
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="flex items-center gap-3 mb-4">
                        <Type className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        <div>
                            <p className="font-semibold text-gray-900 dark:text-white">Text Size</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Adjust font size for better readability
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setFontSize('normal')}
                            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${fontSize === 'normal'
                                ? 'bg-purple-600 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
                                }`}
                        >
                            Normal
                        </button>
                        <button
                            onClick={() => setFontSize('large')}
                            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${fontSize === 'large'
                                ? 'bg-purple-600 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
                                }`}
                        >
                            Large
                        </button>
                        <button
                            onClick={() => setFontSize('xlarge')}
                            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${fontSize === 'xlarge'
                                ? 'bg-purple-600 text-white'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
                                }`}
                        >
                            Extra Large
                        </button>
                    </div>
                </div>

                {/* High Contrast */}
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="flex items-center gap-3">
                        <Contrast className="w-6 h-6 text-green-600 dark:text-green-400" />
                        <div>
                            <p className="font-semibold text-gray-900 dark:text-white">High Contrast</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Increase contrast for better visibility
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setHighContrast(!highContrast)}
                        className={`relative w-14 h-8 rounded-full transition-colors ${highContrast ? 'bg-green-600' : 'bg-gray-300'
                            }`}
                        aria-label="Toggle high contrast"
                    >
                        <div
                            className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${highContrast ? 'translate-x-7' : 'translate-x-1'
                                }`}
                        />
                    </button>
                </div>

                {/* Reduced Motion */}
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <div className="flex items-center gap-3">
                        <Eye className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                        <div>
                            <p className="font-semibold text-gray-900 dark:text-white">Reduce Motion</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Minimize animations and transitions
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setReducedMotion(!reducedMotion)}
                        className={`relative w-14 h-8 rounded-full transition-colors ${reducedMotion ? 'bg-orange-600' : 'bg-gray-300'
                            }`}
                        aria-label="Toggle reduced motion"
                    >
                        <div
                            className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform ${reducedMotion ? 'translate-x-7' : 'translate-x-1'
                                }`}
                        />
                    </button>
                </div>

                {/* Keyboard Shortcuts Info */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                        Keyboard Shortcuts
                    </p>
                    <div className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
                        <p><kbd className="px-2 py-1 bg-white dark:bg-gray-800 rounded border">Tab</kbd> - Navigate forward</p>
                        <p><kbd className="px-2 py-1 bg-white dark:bg-gray-800 rounded border">Shift + Tab</kbd> - Navigate backward</p>
                        <p><kbd className="px-2 py-1 bg-white dark:bg-gray-800 rounded border">Enter</kbd> - Activate buttons/links</p>
                        <p><kbd className="px-2 py-1 bg-white dark:bg-gray-800 rounded border">Esc</kbd> - Close modals</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
