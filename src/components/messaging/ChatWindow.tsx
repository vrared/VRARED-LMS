import { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, Smile, MoreVertical } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { client } from '../../lib/sanity';
import { useAuth } from '../../contexts/AuthContext';

interface Message {
    _id: string;
    sender: {
        _id: string;
        fullName: string;
    };
    content: string;
    timestamp: string;
    read: boolean;
}

interface ChatWindowProps {
    recipientId: string;
    onClose: () => void;
}

export default function ChatWindow({ recipientId, onClose }: ChatWindowProps) {
    const { currentUser } = useAuth();
    // Fetch recipient details inside the component or pass them from parent. 
    // Parent keeps simple state. We need to fetch name/current user ID.
    // Actually, looking at previous code, parent was passing recipientId but not name/currentUserId properly? 
    // Let's refactor to standard simple props.
    // Wait, previous ChatWindow took recipientName and currentUserId. 
    // The previous parent code (LINES 212-215 in Messages.tsx) was ONLY passing recipientId along with an ERROR about onClose.
    // We should simplify ChatWindow to take what's necessary.

    // Let's assume we fetch details inside or derive them.
    const currentUserId = currentUser?._id;
    const [recipientName, setRecipientName] = useState("User");

    // Fetch recipient name if needed
    useEffect(() => {
        const fetchRecipient = async () => {
            const user = await client.fetch(`*[_type=="lmsStudent" && _id==$id][0]{fullName}`, { id: recipientId });
            if (user) setRecipientName(user.fullName);
        }
        fetchRecipient();
    }, [recipientId]);

    // ... rest of component starts ...
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchMessages();

        // Real-time subscription for inner chat
        const subscription = client.listen(
            `*[_type == "message" && 
              ((sender._ref == $userId && recipient._ref == $recipientId) ||
               (sender._ref == $recipientId && recipient._ref == $userId))
            ]`,
            { userId: currentUserId, recipientId }
        ).subscribe(update => {
            console.log("New inner message", update);
            fetchMessages();
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [recipientId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchMessages = async () => {
        try {
            // Fetch messages between current user and recipient
            const messagesData = await client.fetch(
                `*[_type == "message" && 
                  ((sender._ref == $userId && recipient._ref == $recipientId) ||
                   (sender._ref == $recipientId && recipient._ref == $userId))
                ] | order(timestamp asc) {
                    _id,
                    sender->{_id, fullName},
                    content,
                    timestamp,
                    read
                }`,
                { userId: currentUserId, recipientId }
            );

            setMessages(messagesData);

            // Mark received messages as read
            const unreadMessages = messagesData.filter(
                (msg: Message) => !msg.read && msg.sender._id === recipientId
            );

            for (const msg of unreadMessages) {
                await client.patch(msg._id).set({ read: true }).commit();
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!newMessage.trim() || isSending) return;

        setIsSending(true);

        try {
            await client.create({
                _type: 'message',
                sender: {
                    _type: 'reference',
                    _ref: currentUserId
                },
                recipient: {
                    _type: 'reference',
                    _ref: recipientId
                },
                content: newMessage.trim(),
                timestamp: new Date().toISOString(),
                read: false
            });

            setNewMessage('');
            await fetchMessages();
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{recipientName}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Online</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
                        title="Close Chat"
                    >
                        <span className="text-sm font-medium">Close</span>
                    </button>
                    <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400">
                            No messages yet. Start the conversation!
                        </p>
                    </div>
                ) : (
                    messages.map((message) => {
                        const isCurrentUser = message.sender._id === currentUserId;

                        return (
                            <div
                                key={message._id}
                                className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-[70%] ${isCurrentUser ? 'order-2' : 'order-1'}`}>
                                    {!isCurrentUser && (
                                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 ml-3">
                                            {message.sender.fullName}
                                        </p>
                                    )}
                                    <div
                                        className={`px-4 py-3 rounded-2xl ${isCurrentUser
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                                            }`}
                                    >
                                        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                                    </div>
                                    <p className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${isCurrentUser ? 'text-right mr-3' : 'ml-3'
                                        }`}>
                                        {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                                        {isCurrentUser && message.read && ' • Read'}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-end gap-3">
                    <button
                        type="button"
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
                        aria-label="Attach file"
                    >
                        <Paperclip className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>

                    <div className="flex-1 relative">
                        <textarea
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage(e);
                                }
                            }}
                            placeholder="Type a message..."
                            rows={1}
                            className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            style={{ minHeight: '48px', maxHeight: '120px' }}
                        />
                        <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                            aria-label="Add emoji"
                        >
                            <Smile className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                    </div>

                    <button
                        type="submit"
                        disabled={!newMessage.trim() || isSending}
                        className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                        aria-label="Send message"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    Press <kbd className="px-1 bg-gray-200 dark:bg-gray-700 rounded">Enter</kbd> to send, <kbd className="px-1 bg-gray-200 dark:bg-gray-700 rounded">Shift + Enter</kbd> for new line
                </p>
            </form>
        </div>
    );
}
