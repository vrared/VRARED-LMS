export default {
    name: 'pointTransaction',
    title: 'Point Transaction',
    type: 'document',
    fields: [
        {
            name: 'student',
            title: 'Student',
            type: 'reference',
            to: [{ type: 'lmsStudent' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'points',
            title: 'Points',
            type: 'number',
            validation: (Rule: any) => Rule.required(),
            description: 'Positive for earning, negative for spending'
        },
        {
            name: 'source',
            title: 'Source',
            type: 'string',
            options: {
                list: [
                    { title: 'Quiz Completed', value: 'quiz_completed' },
                    { title: 'Quiz Perfect Score', value: 'quiz_perfect' },
                    { title: 'Assignment Submitted', value: 'assignment_submitted' },
                    { title: 'Assignment Grade A', value: 'assignment_grade_a' },
                    { title: 'Discussion Post', value: 'discussion_post' },
                    { title: 'Discussion Reply', value: 'discussion_reply' },
                    { title: 'Best Answer', value: 'best_answer' },
                    { title: 'Course Completed', value: 'course_completed' },
                    { title: 'Lesson Completed', value: 'lesson_completed' },
                    { title: 'Daily Login', value: 'daily_login' },
                    { title: 'Streak Milestone', value: 'streak_milestone' },
                    { title: 'Achievement Unlocked', value: 'achievement_unlocked' },
                    { title: 'Referral', value: 'referral' },
                    { title: 'Review Written', value: 'review_written' },
                    { title: 'Manual Award', value: 'manual_award' },
                    { title: 'Manual Deduction', value: 'manual_deduction' }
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
            name: 'reference',
            title: 'Reference',
            type: 'object',
            description: 'Reference to source entity',
            fields: [
                {
                    name: 'type',
                    title: 'Reference Type',
                    type: 'string',
                    options: {
                        list: ['quiz', 'assignment', 'discussion', 'course', 'achievement']
                    }
                },
                {
                    name: 'id',
                    title: 'Reference ID',
                    type: 'string'
                }
            ]
        },
        {
            name: 'description',
            title: 'Description',
            type: 'string',
            description: 'Human-readable description of transaction'
        },
        {
            name: 'multiplier',
            title: 'Multiplier',
            type: 'number',
            initialValue: 1,
            description: 'Point multiplier (e.g., 2x for special events)'
        },
        {
            name: 'awardedBy',
            title: 'Awarded By',
            type: 'reference',
            to: [{ type: 'lmsStudent' }],
            description: 'For manual awards - who gave the points'
        }
    ],
    preview: {
        select: {
            studentName: 'student.fullName',
            points: 'points',
            source: 'source',
            timestamp: 'timestamp'
        },
        prepare(selection: any) {
            const { studentName, points, source, timestamp } = selection;
            const sign = points > 0 ? '+' : '';
            return {
                title: `${sign}${points} pts - ${studentName}`,
                subtitle: source,
                description: new Date(timestamp).toLocaleString()
            };
        }
    }
};
