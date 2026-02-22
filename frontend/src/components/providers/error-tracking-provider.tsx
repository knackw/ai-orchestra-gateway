'use client';

import { useEffect } from 'react';
import { initErrorTracking } from '@/lib/error-tracking';

/**
 * Client-side error tracking initialization
 * Initialize once on app mount
 */
export function ErrorTrackingProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        initErrorTracking();
    }, []);

    return <>{children}</>;
}

export default ErrorTrackingProvider;
