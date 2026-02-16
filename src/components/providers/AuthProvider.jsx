'use client';

import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuthStatus, refreshToken } from '@/store/slices/authSlice';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import TokenExpirationModal from '@/components/features/TokenExpirationModal';

export default function AuthProvider({ children }) {
    const dispatch = useDispatch();
    const { 
        isLoading, 
        isInitialized, 
        isAuthenticated, 
        tokenExpiry,
        refreshToken: refreshTokenValue 
    } = useSelector(state => state.auth);

    // Initialize authentication on app startup (only once)
    useEffect(() => {
        if (!isInitialized) {
            console.log('AuthProvider: Initializing JWT authentication');
            dispatch(checkAuthStatus());
        }
    }, [dispatch, isInitialized]);

    // DISABLED: Token monitoring and auto-refresh - Let manual modal system handle expiration
    // const checkTokenExpiry = useCallback(async () => {
    //     // DISABLED - Manual refresh system only
    // }, []);

    // DISABLED: No automatic token refresh - manual modal handles this
    // useEffect(() => {
    //     // DISABLED - No automatic monitoring
    // }, []);

    // Show loading spinner while initializing authentication
    if (!isInitialized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center space-y-4">
                    <LoadingSpinner size="xl" />
                    <p className="text-sm text-muted-foreground">
                        Initializing JWT authentication...
                    </p>
                    {process.env.NODE_ENV === 'development' && (
                        <div className="text-xs text-muted-foreground/70 text-center">
                            <div>Loading: {isLoading.toString()}</div>
                            <div>Initialized: {isInitialized.toString()}</div>
                            <div>Authenticated: {isAuthenticated.toString()}</div>
                            {tokenExpiry && (
                                <div>Token Expiry: {new Date(tokenExpiry).toLocaleTimeString()}</div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <>
            {children}
            {isAuthenticated && <TokenExpirationModal />}
        </>
    );
}