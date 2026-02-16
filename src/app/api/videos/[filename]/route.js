import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET(request, { params }) {
    try {
        const { filename } = await params;
        const url = new URL(request.url);

        // Check referrer to ensure request is coming from our app
        const referer = request.headers.get('referer');
        const origin = request.headers.get('origin');
        const host = request.headers.get('host');

        // Allow only requests from our domain
        if (!referer || (!referer.includes(host) && !referer.includes('localhost'))) {
            return new NextResponse('Unauthorized access', { status: 403 });
        }

        // Decode the filename
        const decodedFilename = decodeURIComponent(filename);

        // Validate filename to prevent directory traversal
        if (decodedFilename.includes('..') || decodedFilename.includes('/') || decodedFilename.includes('\\')) {
            return new NextResponse('Invalid filename', { status: 400 });
        }

        // Path to videos in public folder
        const videoPath = path.join(process.cwd(), 'public', 'videos', decodedFilename);

        // Check if file exists
        try {
            await fs.access(videoPath);
        } catch {
            return new NextResponse('Video not found', { status: 404 });
        }

        // Get file stats
        const stats = await fs.stat(videoPath);
        const fileSize = stats.size;

        // Handle range requests for video streaming
        const range = request.headers.get('range');

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = (end - start) + 1;

            // Read only the requested chunk
            const fileHandle = await fs.open(videoPath, 'r');
            const buffer = Buffer.alloc(chunksize);
            await fileHandle.read(buffer, 0, chunksize, start);
            await fileHandle.close();

            return new NextResponse(buffer, {
                status: 206, // Partial Content
                headers: {
                    'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                    'Accept-Ranges': 'bytes',
                    'Content-Length': chunksize.toString(),
                    'Content-Type': 'video/mp4',
                    'Content-Disposition': 'inline',
                    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'SAMEORIGIN',
                    'X-XSS-Protection': '1; mode=block',
                    'Referrer-Policy': 'same-origin',
                    'Content-Security-Policy': "default-src 'self'; media-src 'self'",
                },
            });
        } else {
            // Serve entire file
            const fileBuffer = await fs.readFile(videoPath);

            return new NextResponse(fileBuffer, {
                status: 200,
                headers: {
                    'Content-Type': 'video/mp4',
                    'Content-Length': fileSize.toString(),
                    'Content-Disposition': 'inline',
                    'Accept-Ranges': 'bytes',
                    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'SAMEORIGIN',
                    'X-XSS-Protection': '1; mode=block',
                    'Referrer-Policy': 'same-origin',
                    'Content-Security-Policy': "default-src 'self'; media-src 'self'",
                },
            });
        }
    } catch (error) {
        console.error('Error serving video:', error);
        return new NextResponse('Error serving video', { status: 500 });
    }
}
