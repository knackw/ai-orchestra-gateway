'use client';

import { OnboardingProvider } from '@/components/providers/onboarding-provider';
import { OnboardingWrapper } from '@/components/onboarding';
import { useAuth } from '@/hooks/useAuth';

interface OnboardingClientWrapperProps {
    children: React.ReactNode;
}

/**
 * Client-side wrapper for onboarding functionality
 * Only renders for authenticated users
 */
export function OnboardingClientWrapper({ children }: OnboardingClientWrapperProps) {
    const { isAuthenticated, isLoading } = useAuth();

    // Don't wrap if auth is still loading or user not authenticated
    if (isLoading || !isAuthenticated) {
        return <>{children}</>;
    }

    return (
        <OnboardingProvider>
            <OnboardingWrapper>
                {children}
            </OnboardingWrapper>
        </OnboardingProvider>
    );
}

export default OnboardingClientWrapper;
