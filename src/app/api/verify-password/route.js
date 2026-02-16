import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { email, password } = await request.json();

        // Validate input
        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            );
        }

        // Check stored passwords (in production, use Redis or database)
        global.tempPasswords = global.tempPasswords || new Map();
        
        // Debug: Log all stored passwords
        console.log('🔍 Verifying password for:', email);
        console.log('🗄️ Currently stored passwords:', Array.from(global.tempPasswords.keys()));
        console.log('📊 Total stored passwords:', global.tempPasswords.size);
        
        const storedData = global.tempPasswords.get(email);
        
        if (!storedData) {
            console.log('❌ No stored data found for:', email);
            return NextResponse.json(
                { error: 'No password generated for this email. Please generate a new password.' },
                { status: 404 }
            );
        }
        
        console.log('✅ Found stored data for:', email, 'Password:', storedData.password);

        // Check if password has expired
        if (Date.now() > storedData.expires) {
            global.tempPasswords.delete(email);
            return NextResponse.json(
                { error: 'Password has expired. Please generate a new password.' },
                { status: 410 }
            );
        }

        // Verify password with detailed debugging
        console.log('🔍 Password comparison:');
        console.log('   Stored password:', JSON.stringify(storedData.password));
        console.log('   Received password:', JSON.stringify(password));
        console.log('   Stored password length:', storedData.password.length);
        console.log('   Received password length:', password.length);
        console.log('   Are they equal?:', storedData.password === password);
        console.log('   Stored password type:', typeof storedData.password);
        console.log('   Received password type:', typeof password);
        
        if (storedData.password !== password) {
            console.log('❌ Password mismatch detected!');
            return NextResponse.json(
                { error: 'Invalid password. Please check your email and try again.' },
                { status: 401 }
            );
        }

        // Password is correct - clean up and return success with redirect
        global.tempPasswords.delete(email);
        console.log(`✅ Password verified successfully for: ${email}`);

        return NextResponse.json({
            success: true,
            message: 'Password verified successfully!',
            redirect: '/videos', // Simple redirect to videos page
            email: email,
            domain: email.split('@')[1]
        });

    } catch (error) {
        console.error('❌ Password verification failed:', error);

        return NextResponse.json(
            {
                error: 'Failed to verify password. Please try again.',
                development: true,
                details: error.message
            },
            { status: 500 }
        );
    }
}