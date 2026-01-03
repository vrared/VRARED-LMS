export default {
    name: 'studentStreak',
    title: 'Student Streak',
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
            name: 'currentStreak',
            title: 'Current Streak (days)',
            type: 'number',
            validation: (Rule: any) => Rule.min(0),
            initialValue: 0
        },
        {
            name: 'longestStreak',
            title: 'Longest Streak (days)',
            type: 'number',
            validation: (Rule: any) => Rule.min(0),
            initialValue: 0
        },
        {
            name: 'lastActivityDate',
            title: 'Last Activity Date',
            type: 'date',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'streakHistory',
            title: 'Streak History',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        {
                            name: 'date',
                            title: 'Date',
                            type: 'date'
                        },
                        {
                            name: 'active',
                            title: 'Was Active',
                            type: 'boolean'
                        },
                        {
                            name: 'activityCount',
                            title: 'Activity Count',
                            type: 'number',
                            description: 'Number of activities on this day'
                        }
                    ]
                }
            ]
        },
        {
            name: 'freezesUsed',
            title: 'Streak Freezes Used',
            type: 'number',
            initialValue: 0,
            description: 'Number of times streak freeze was used'
        },
        {
            name: 'freezesAvailable',
            title: 'Streak Freezes Available',
            type: 'number',
            initialValue: 0,
            description: 'Number of streak freezes student can use'
        },
        {
            name: 'milestones',
            title: 'Milestones Reached',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        {
                            name: 'days',
                            title: 'Days',
                            type: 'number'
                        },
                        {
                            name: 'reachedAt',
                            title: 'Reached At',
                            type: 'datetime'
                        },
                        {
                            name: 'rewardClaimed',
                            title: 'Reward Claimed',
                            type: 'boolean',
                            initialValue: false
                        }
                    ]
                }
            ],
            description: 'Track 7, 30, 60, 100 day milestones'
        }
    ],
    preview: {
        select: {
            studentName: 'student.fullName',
            currentStreak: 'currentStreak',
            longestStreak: 'longestStreak'
        },
        prepare(selection: any) {
            const { studentName, currentStreak, longestStreak } = selection;
            return {
                title: `${studentName} - ${currentStreak} day streak`,
                subtitle: `Longest: ${longestStreak} days`,
                media: '🔥'
            };
        }
    }
};
