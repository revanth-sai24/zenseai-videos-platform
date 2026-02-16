import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { email } = await request.json();

        // Validate input
        if (!email) {
            return NextResponse.json(
                { error: 'Email is required for logout' },
                { status: 400 }
            );
        }

        // Clear the user's stored password from global storage
        global.tempPasswords = global.tempPasswords || new Map();
        
        console.log('🔓 Logging out user:', email);
        console.log('🗄️ Stored passwords before logout:', Array.from(global.tempPasswords.keys()));
        
        // Remove the user's temporary password data
        const wasDeleted = global.tempPasswords.delete(email);
        
        if (wasDeleted) {
            console.log('✅ Successfully removed stored data for:', email);
        } else {
            console.log('⚠️ No stored data found for:', email);
        }
        
        console.log('🗄️ Stored passwords after logout:', Array.from(global.tempPasswords.keys()));
        console.log('📊 Remaining stored passwords:', global.tempPasswords.size);

        return NextResponse.json({
            success: true,
            message: 'Logged out successfully',
            email: email
        });

    } catch (error) {
        console.error('❌ Logout failed:', error);

        return NextResponse.json(
            {
                error: 'Failed to logout. Please try again.',
                development: true,
                details: error.message
            },
            { status: 500 }
        );
    }
}