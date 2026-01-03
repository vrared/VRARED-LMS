import { Resend } from 'resend';

// Initialize Resend with API key from environment variables
const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(request: Request) {
    if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const { email, token, name } = await request.json();

        if (!email || !token) {
            return new Response(JSON.stringify({ error: 'Missing email or token' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        const verificationLink = `${process.env.VITE_APP_URL || 'http://localhost:5173'}/lms/verify-email?token=${token}`;

        const { data, error } = await resend.emails.send({
            from: 'VRARED LMS <onboarding@resend.dev>', // User should update this domain
            to: [email],
            subject: 'Verify your VRARED LMS Account',
            html: `
        <div style="font-family: sans-serif; max-w-width: 600px; margin: 0 auto;">
          <h1>Welcome to VRARED LMS, ${name}!</h1>
          <p>Please click the button below to verify your email address and activate your account.</p>
          <a href="${verificationLink}" style="background-color: #D4AF37; color: #000; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; font-weight: bold;">Verify Email</a>
          <p style="margin-top: 24px; font-size: 14px; color: #666;">If the button doesn't work, verify by copying and pasting this link:</p>
          <p style="font-size: 14px; color: #666;">${verificationLink}</p>
        </div>
      `,
        });

        if (error) {
            console.error('Resend error:', error);
            return new Response(JSON.stringify({ error: error.message }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        return new Response(JSON.stringify({ message: 'Email sent successfully', data }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error: any) {
        console.error('Server error:', error);
        return new Response(JSON.stringify({ error: error.message || 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
