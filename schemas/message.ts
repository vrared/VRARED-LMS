export default {
    name: 'message',
    title: 'Message',
    type: 'document',
    fields: [
        {
            name: 'sender',
            title: 'Sender',
            type: 'reference',
            to: [{ type: 'lmsStudent' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'recipient',
            title: 'Recipient',
            type: 'reference',
            to: [{ type: 'lmsStudent' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'content',
            title: 'Message Content',
            type: 'text',
            validation: (Rule: any) => Rule.required().max(5000)
        },
        {
            name: 'timestamp',
            title: 'Sent At',
            type: 'datetime',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'read',
            title: 'Read',
            type: 'boolean',
            initialValue: false
        },
        {
            name: 'attachments',
            title: 'Attachments',
            type: 'array',
            of: [
                {
                    type: 'file',
                    options: {
                        accept: 'image/*,.pdf,.doc,.docx'
                    }
                }
            ]
        }
    ],
    preview: {
        select: {
            senderName: 'sender.fullName',
            recipientName: 'recipient.fullName',
            content: 'content',
            timestamp: 'timestamp'
        },
        prepare(selection: any) {
            const { senderName, recipientName, content, timestamp } = selection;
            return {
                title: `${senderName} → ${recipientName}`,
                subtitle: content?.substring(0, 100) + (content?.length > 100 ? '...' : ''),
                description: new Date(timestamp).toLocaleString()
            };
        }
    }
};
