export default {
    name: 'studentAchievement',
    title: 'Student Achievement',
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
            name: 'achievement',
            title: 'Achievement',
            type: 'reference',
            to: [{ type: 'achievement' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'unlockedAt',
            title: 'Unlocked At',
            type: 'datetime',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'progress',
            title: 'Progress',
            type: 'number',
            description: 'Progress towards unlocking (0-100)',
            validation: (Rule: any) => Rule.min(0).max(100)
        }
    ],
    preview: {
        select: {
            studentName: 'student.fullName',
            achievementTitle: 'achievement.title',
            unlockedAt: 'unlockedAt'
        },
        prepare(selection: any) {
            const { studentName, achievementTitle, unlockedAt } = selection;
            return {
                title: achievementTitle,
                subtitle: `Unlocked by ${studentName}`,
                description: new Date(unlockedAt).toLocaleDateString()
            };
        }
    }
};
