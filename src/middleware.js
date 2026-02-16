import { NextResponse } from 'next/server';

export function middleware(request) {
    const { pathname } = request.nextUrl;

    // Block direct access to video files in /videos/ path but allow API access
    if (pathname.startsWith('/videos/') && !pathname.startsWith('/videos/page')) {
        return new NextResponse('Direct access to videos is not allowed. Please use the application interface.', {
            status: 403,
            headers: {
                'Content-Type': 'text/plain',
            },
        });
    }

    // Add security headers to video API responses to prevent direct access
    if (pathname.startsWith('/api/videos/')) {
        const response = NextResponse.next();
        response.headers.set('X-Content-Type-Options', 'nosniff');
        response.headers.set('X-Frame-Options', 'SAMEORIGIN');
        response.headers.set('Referrer-Policy', 'same-origin');
        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/videos/:path*', '/api/videos/:path*'],
};
