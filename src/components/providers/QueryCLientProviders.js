'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export function Providers({ children }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        retry: false, // NO RETRIES - API called only once
                        refetchOnWindowFocus: false,
                        refetchOnMount: false,
                    },
                    mutations: {
                        retry: false, // NO RETRIES - API called only once
                    },
                },
            })
    );

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {/* Only show devtools in development and when available */}
            {process.env.NODE_ENV === 'development' && (
                <>
                    {/* Lazy load devtools only in development */}
                    {typeof window !== 'undefined' && <DevtoolsWrapper />}
                </>
            )}
        </QueryClientProvider>
    );
}

// Separate component for devtools to handle dynamic import
function DevtoolsWrapper() {
    const [Devtools, setDevtools] = useState(null);

    useState(() => {
        // Dynamically import devtools only if available
        import('@tanstack/react-query-devtools')
            .then(({ ReactQueryDevtools }) => {
                setDevtools(() => ReactQueryDevtools);
            })
            .catch(() => {
                // Devtools not available, silently fail
                console.log('React Query Devtools not installed');
            });
    }, []);

    if (!Devtools) return null;

    return <Devtools initialIsOpen={false} />;
}
