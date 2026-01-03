export default {
    name: 'lmsStudent',
    title: 'LMS Student',
    type: 'document',
    fields: [
        {
            name: 'fullName',
            title: 'Full Name',
            type: 'string',
        },
        {
            name: 'email',
            title: 'Email Address',
            type: 'string',
        },
        {
            name: 'passwordHash',
            title: 'Password Hash',
            type: 'string',
            hidden: true, // Hide from Studio UI
        },
        {
            name: 'phone',
            title: 'Phone Number',
            type: 'string',
        },
        {
            name: 'verificationToken',
            title: 'Verification Token',
            type: 'string',
            hidden: true
        },
        {
            name: 'resetToken',
            title: 'Password Reset Token',
            type: 'string',
            hidden: true
        },
        {
            name: 'resetTokenExpiry',
            title: 'Reset Token Expiry',
            type: 'datetime',
            hidden: true
        },
        {
            name: 'location',
            title: 'Location',
            type: 'object',
            fields: [
                { name: 'city', type: 'string', title: 'City' },
                { name: 'country', type: 'string', title: 'Country' }
            ]
        },
        {
            name: 'bio',
            title: 'Bio',
            type: 'text',
        },
        {
            name: 'profileImage',
            title: 'Profile Image',
            type: 'image',
            options: {
                hotspot: true,
            },
        },
        {
            name: 'accountStatus',
            title: 'Account Status',
            type: 'string',
            options: {
                list: [
                    { title: 'Active', value: 'active' },
                    { title: 'Suspended', value: 'suspended' },
                    { title: 'Pending', value: 'pending' }
                ],
            },
            initialValue: 'active'
        },
        {
            name: 'dateJoined',
            title: 'Date Joined',
            type: 'datetime',
        }
    ],
    preview: {
        select: {
            title: 'fullName',
            subtitle: 'email',
            media: 'profileImage'
        }
    }
}
