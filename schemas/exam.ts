export default {
    name: 'exam',
    title: 'Exam',
    type: 'document',
    fields: [
        {
            name: 'title',
            title: 'Exam Title',
            type: 'string',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'course',
            title: 'Related Course',
            type: 'reference',
            to: [{ type: 'course' }],
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'duration',
            title: 'Duration (minutes)',
            type: 'number',
            initialValue: 60,
            validation: (Rule: any) => Rule.required().min(1)
        },
        {
            name: 'passingScore',
            title: 'Passing Score (%)',
            type: 'number',
            initialValue: 70,
            validation: (Rule: any) => Rule.required().min(0).max(100)
        },
        {
            name: 'questions',
            title: 'Questions',
            type: 'array',
            of: [{ type: 'question' }],
            validation: (Rule: any) => Rule.required().min(1)
        },
        {
            name: 'isActive',
            title: 'Is Active',
            type: 'boolean',
            initialValue: true
        }
    ],
    preview: {
        select: {
            title: 'title',
            course: 'course.title',
            questionCount: 'questions.length'
        },
        prepare(selection: any) {
            const { title, course, questionCount } = selection;
            return {
                title: title,
                subtitle: `${course || 'No Course'} - ${questionCount || 0} questions`
            };
        }
    }
}
