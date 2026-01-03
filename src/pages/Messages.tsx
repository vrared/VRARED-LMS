import { useState, useEffect } from 'react';
import { Search, Send } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { client } from '../lib/sanity';
import ChatWindow from '../components/messaging/ChatWindow';

interface Conversation {
    _id: string;
    otherUser: {
        _id: string;
        fullName: string;
        profileImage?: string;
    };
    lastMessage: {
        content: string;
        timestamp: string;
        read: boolean;
    };
    unreadCount: number;
}

export default function Messages() {
    const { currentUser, isAuthenticated, isLoading: authLoading } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated && currentUser) {
            fetchConversations();
        }
    }, [isAuthenticated, currentUser]);

    useEffect(() => {
        // Real-time listener for new messages
        if (!currentUser) return;

        const subscription = client.listen(
            `*[_type == "message" && (sender._ref == $userId || recipient._ref == $userId)]`,
            { userId: currentUser._id }
        ).subscribe(update => {
            // Re-fetch conversations on any update
            console.log("New message detected", update);
            fetchConversations();
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [currentUser]);

    const fetchConversations = async () => {
        if (!currentUser) return;

        setIsLoading(true);
        try {
            // Fetch all messages involving current user
            const messages = await client.fetch(`
                *[_type == "message" && (sender._ref == $userId || recipient._ref == $userId)] 
                | order(timestamp desc) {
                    _id,
                    sender->{_id, fullName, profileImage},
                    recipient->{_id, fullName, profileImage},
                    content,
                    timestamp,
                    read
                }
            `, { userId: currentUser._id });

            // Group messages into conversations
            const conversationMap = new Map<string, any>();

            messages.forEach((msg: any) => {
                const otherUser = msg.sender._id === currentUser._id ? msg.recipient : msg.sender;
                const conversationId = otherUser._id;

                if (!conversationMap.has(conversationId)) {
                    conversationMap.set(conversationId, {
                        _id: conversationId,
                        otherUser: {
                            _id: otherUser._id,
                            fullName: otherUser.fullName,
                            profileImage: otherUser.profileImage
                        },
                        lastMessage: {
                            content: msg.content,
                            timestamp: msg.timestamp,
                            read: msg.read
                        },
                        unreadCount: 0
                    });
                }

                // Count unread messages
                if (msg.recipient._id === currentUser._id && !msg.read) {
                    const conv = conversationMap.get(conversationId);
                    if (conv) {
                        conv.unreadCount++;
                    }
                }
            });

            setConversations(Array.from(conversationMap.values()));
        } catch (error) {
            console.error('Error fetching conversations:', error);
            setConversations([]);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredConversations = conversations.filter(conv =>
        conv.otherUser.fullName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-gray-900 pt-20 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading messages...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        window.location.href = '/lms/login';
        return null;
    }

    return (
        <div className="pt-20 min-h-screen bg-slate-50 dark:bg-gray-900">
            <div className="container mx-auto px-6 py-8">
                <div className="mb-6">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Messages</h1>
                    <p className="text-gray-600 dark:text-gray-400">Connect with instructors and peers</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Conversations List */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                            {/* Search */}
                            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search conversations..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                            </div>

                            {/* Conversation List */}
                            <div className="overflow-y-auto max-h-[600px]">
                                {filteredConversations.length > 0 ? (
                                    filteredConversations.map((conv) => (
                                        <button
                                            key={conv._id}
                                            onClick={() => setSelectedConversation(conv.otherUser._id)}
                                            className={`w-full p-4 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 ${selectedConversation === conv.otherUser._id
                                                ? 'bg-blue-50 dark:bg-blue-900/20'
                                                : ''
                                                }`}
                                        >
                                            {/* Avatar */}
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                                                {conv.otherUser.fullName.charAt(0).toUpperCase()}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0 text-left">
                                                <div className="flex items-center justify-between mb-1">
                                                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                                                        {conv.otherUser.fullName}
                                                    </h3>
                                                    {conv.unreadCount > 0 && (
                                                        <span className="ml-2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                                                            {conv.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                                    {conv.lastMessage.content}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                                    {new Date(conv.lastMessage.timestamp).toLocaleTimeString([], {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                                        {searchQuery ? 'No conversations found' : 'No messages yet'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Chat Window */}
                    <div className="lg:col-span-2">
                        {selectedConversation ? (
                            <ChatWindow
                                recipientId={selectedConversation}
                                onClose={() => setSelectedConversation(null)}
                            />
                        ) : (
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 h-[600px] flex items-center justify-center">
                                <div className="text-center text-gray-500 dark:text-gray-400">
                                    <Send className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                    <p className="text-lg font-medium">Select a conversation</p>
                                    <p className="text-sm">Choose a conversation from the list to start messaging</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
