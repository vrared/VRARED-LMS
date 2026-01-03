export default {
    name: 'certificate',
    title: 'Certificate',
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
            name: 'certificateNumber',
            title: 'Certificate Number',
            type: 'string',
            validation: (Rule: any) => Rule.required(),
            description: 'Unique certificate identifier (e.g., CERT-2026-001234)'
        },
        {
            name: 'issuedDate',
            title: 'Issued Date',
            type: 'datetime',
            validation: (Rule: any) => Rule.required()
        },
        {
            name: 'expiryDate',
            title: 'Expiry Date',
            type: 'datetime',
            description: 'Optional - for certificates that expire'
        },
        {
            name: 'verificationCode',
            title: 'Verification Code',
            type: 'string',
            validation: (Rule: any) => Rule.required(),
            description: 'QR code or verification hash for authenticity'
        },
        {
            name: 'finalGrade',
            title: 'Final Grade',
            type: 'number',
            validation: (Rule: any) => Rule.min(0).max(100)
        },
        {
            name: 'honors',
            title: 'Honors',
            type: 'string',
            options: {
                list: [
                    { title: 'None', value: 'none' },
                    { title: 'Pass', value: 'pass' },
                    { title: 'Merit', value: 'merit' },
                    { title: 'Distinction', value: 'distinction' },
                    { title: 'High Distinction', value: 'high_distinction' }
                ]
            }
        },
        {
            name: 'pdfUrl',
            title: 'PDF URL',
            type: 'url',
            description: 'Link to generated PDF certificate'
        },
        {
            name: 'metadata',
            title: 'Metadata',
            type: 'object',
            fields: [
                {
                    name: 'totalHours',
                    title: 'Total Course Hours',
                    type: 'number'
                },
                {
                    name: 'completionRate',
                    title: 'Completion Rate (%)',
                    type: 'number'
                },
                {
                    name: 'quizAverage',
                    title: 'Quiz Average (%)',
                    type: 'number'
                },
                {
                    name: 'assignmentAverage',
                    title: 'Assignment Average (%)',
                    type: 'number'
                }
            ]
        },
        {
            name: 'issuedBy',
            title: 'Issued By',
            type: 'reference',
            to: [{ type: 'lmsStudent' }],
            description: 'Instructor or admin who issued certificate'
        },
        {
            name: 'revoked',
            title: 'Revoked',
            type: 'boolean',
            initialValue: false
        },
        {
            name: 'revokedReason',
            title: 'Revocation Reason',
            type: 'text'
        }
    ],
    preview: {
        select: {
            studentName: 'student.fullName',
            courseTitle: 'course.title',
            certificateNumber: 'certificateNumber',
            issuedDate: 'issuedDate'
        },
        prepare(selection: any) {
            const { studentName, courseTitle, certificateNumber, issuedDate } = selection;
            return {
                title: certificateNumber,
                subtitle: `${studentName} - ${courseTitle}`,
                description: `Issued: ${new Date(issuedDate).toLocaleDateString()}`
            };
        }
    }
};
