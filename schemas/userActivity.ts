export default {
    name: 'userActivity',
    title: 'User Activity',
    type: 'document',
    fields: [
        {
            name: 'user',
            title: 'User',
            type: 'reference',
            to: [{ type: 'lmsStudent' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'action',
            title: 'Action Type',
            type: 'string',
            options: {
                list: [
                    { title: 'Login', value: 'login' },
                    { title: 'Logout', value: 'logout' },
                    { title: 'Lesson Viewed', value: 'lesson_viewed' },
                    { title: 'Quiz Started', value: 'quiz_started' },
                    { title: 'Quiz Completed', value: 'quiz_completed' },
                    { title: 'Assignment Submitted', value: 'assignment_submitted' },
                    { title: 'Discussion Posted', value: 'discussion_posted' },
                    { title: 'Discussion Replied', value: 'discussion_replied' },
                    { title: 'Course Enrolled', value: 'course_enrolled' },
                    { title: 'Course Completed', value: 'course_completed' },
                    { title: 'Certificate Earned', value: 'certificate_earned' },
                    { title: 'Achievement Unlocked', value: 'achievement_unlocked' },
                    { title: 'Message Sent', value: 'message_sent' }
                ]
            },
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'timestamp',
            title: 'Timestamp',
            type: 'datetime',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'metadata',
            title: 'Metadata',
            type: 'object',
            fields: [
                {
                    name: 'courseId',
                    title: 'Course ID',
                    type: 'string'
                },
                {
                    name: 'lessonId',
                    title: 'Lesson ID',
                    type: 'string'
                },
                {
                    name: 'quizId',
                    title: 'Quiz ID',
                    type: 'string'
                },
                {
                    name: 'score',
                    title: 'Score',
                    type: 'number'
                },
                {
                    name: 'duration',
                    title: 'Duration (seconds)',
                    type: 'number'
                }
            ]
        },
        {
            name: 'ipAddress',
            title: 'IP Address',
            type: 'string'
        },
        {
            name: 'userAgent',
            title: 'User Agent',
            type: 'string'
        }
    ],
    preview: {
        select: {
            userName: 'user.fullName',
            action: 'action',
            timestamp: 'timestamp'
        },
        prepare(selection: any) {
            const { userName, action, timestamp } = selection;
            return {
                title: `${userName} - ${action}`,
                subtitle: new Date(timestamp).toLocaleString()
            };
        }
    }
};
