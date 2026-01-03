export default {
    name: 'enrollment',
    title: 'Course Enrollment',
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
            name: 'course',
            title: 'Course',
            type: 'reference',
            to: [{ type: 'course' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'enrolledAt',
            title: 'Enrolled At',
            type: 'datetime',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'status',
            title: 'Status',
            type: 'string',
            options: {
                list: [
                    { title: 'Active', value: 'active' },
                    { title: 'Completed', value: 'completed' },
                    { title: 'Dropped', value: 'dropped' },
                    { title: 'Paused', value: 'paused' }
                ]
            },
            initialValue: 'active'
        },
        {
            name: 'progress',
            title: 'Progress (%)',
            type: 'number',
            validation: (Rule: any) => Rule.min(0).max(100),
            initialValue: 0
        },
        {
            name: 'completedLessons',
            title: 'Completed Lessons',
            type: 'array',
            of: [{ type: 'string' }],
            description: 'Array of lesson IDs that have been completed'
        },
        {
            name: 'totalLessons',
            title: 'Total Lessons',
            type: 'number',
            description: 'Total number of lessons in course (cached for performance)'
        },
        {
            name: 'lastAccessed',
            title: 'Last Accessed',
            type: 'datetime'
        },
        {
            name: 'completedAt',
            title: 'Completed At',
            type: 'datetime'
        },
        {
            name: 'certificateIssued',
            title: 'Certificate Issued',
            type: 'boolean',
            initialValue: false
        },
        {
            name: 'finalGrade',
            title: 'Final Grade (%)',
            type: 'number',
            validation: (Rule: any) => Rule.min(0).max(100)
        },
        {
            name: 'notes',
            title: 'Notes',
            type: 'text',
            description: 'Instructor or admin notes about this enrollment'
        }
    ],
    preview: {
        select: {
            studentName: 'student.fullName',
            courseTitle: 'course.title',
            progress: 'progress',
            status: 'status'
        },
        prepare(selection: any) {
            const { studentName, courseTitle, progress, status } = selection;
            return {
                title: `${studentName} - ${courseTitle}`,
                subtitle: `${progress}% complete`,
                description: `Status: ${status}`
            };
        }
    }
};
