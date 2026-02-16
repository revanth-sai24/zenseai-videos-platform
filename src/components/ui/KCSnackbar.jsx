"use client";

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { HiXMark as HiOutlineX, HiOutlineCheckCircle, HiOutlineExclamationTriangle, HiOutlineInformationCircle } from 'react-icons/hi2';
import { selectSnackbar, hideSnackbar } from '@/store/slices/kcSlice';

const KCSnackbar = () => {
    const dispatch = useDispatch();
    const snackbar = useSelector(selectSnackbar);

    useEffect(() => {
        if (snackbar.open) {
            const timer = setTimeout(() => {
                dispatch(hideSnackbar());
            }, 6000); // Auto-hide after 6 seconds

            return () => clearTimeout(timer);
        }
    }, [snackbar.open, dispatch]);

    if (!snackbar.open) {
        return null;
    }

    const getIcon = () => {
        switch (snackbar.severity) {
            case 'success':
                return <HiOutlineCheckCircle className="h-4 w-4" />;
            case 'error':
                return <HiOutlineExclamationTriangle className="h-4 w-4" />;
            case 'warning':
                return <HiOutlineExclamationTriangle className="h-4 w-4" />;
            default:
                return <HiOutlineInformationCircle className="h-4 w-4" />;
        }
    };

    const getVariant = () => {
        switch (snackbar.severity) {
            case 'error':
                return 'destructive';
            default:
                return 'default';
        }
    };

    return (
        <div className="fixed top-4 right-4 z-50 max-w-md">
            <Alert variant={getVariant()} className="pr-12">
                {getIcon()}
                <AlertDescription className="ml-2">
                    {snackbar.message}
                </AlertDescription>
                <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 h-8 w-8 p-0"
                    onClick={() => dispatch(hideSnackbar())}
                >
                    <HiOutlineX className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                </Button>
            </Alert>
        </div>
    );
};

export default KCSnackbar;