export default {
    name: 'question',
    title: 'Question',
    type: 'object',
    fields: [
        {
            name: 'question',
            title: 'Question Text',
            type: 'text',
            rows: 3,
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'options',
            title: 'Options',
            type: 'array',
            of: [{ type: 'string' }],
            validation: (Rule: any) => Rule.required().min(2)
        },
        {
            name: 'correctAnswer',
            title: 'Correct Answer Index',
            type: 'number',
            description: 'The index of the correct answer (0 for 1st option, 1 for 2nd, etc.)',
            validation: (Rule: any) => Rule.required().min(0)
        },
        {
            name: 'explanation',
            title: 'Answer Explanation',
            type: 'text',
            description: 'Optional explanation shown after answering'
        }
    ]
}
