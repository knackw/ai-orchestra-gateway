'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useOnboardingContext } from '@/components/providers/onboarding-provider';
import { WelcomeModal } from './WelcomeModal';

interface OnboardingWrapperProps {
    children: React.ReactNode;
}

/**
 * OnboardingWrapper
 * 
 * Wraps the app to show onboarding modals at appropriate times.
 * Handles welcome modal display and step completion triggers.
 */
export function OnboardingWrapper({ children }: OnboardingWrapperProps) {
    const pathname = usePathname();
    const router = useRouter();
    const {
        state,
        isLoading,
        isComplete,
        completeStep,
        skipOnboarding,
    } = useOnboardingContext();

    const [showWelcome, setShowWelcome] = useState(false);

    // Show welcome modal for first-time users
    useEffect(() => {
        if (!isLoading && state && !state.steps.welcomeSeen && !isComplete) {
            // Small delay to prevent flash
            const timer = setTimeout(() => setShowWelcome(true), 500);
            return () => clearTimeout(timer);
        }
    }, [isLoading, state, isComplete]);

    // Track page visits for step completion
    useEffect(() => {
        if (!state || isComplete) return;

        // Check if user is exploring dashboard
        if (pathname === '/dashboard' && !state.steps.dashboardExplored) {
            // Mark as explored after 5 seconds on page
            const timer = setTimeout(() => {
                completeStep('dashboardExplored');
            }, 5000);
            return () => clearTimeout(timer);
        }

        // Check if user visited playground
        if (pathname === '/playground' && !state.steps.playgroundUsed) {
            // Will be marked when first request is sent
        }

        // Check if user visited billing
        if (pathname === '/billing' && !state.steps.planSelected) {
            // Will be marked when plan is selected
        }
    }, [pathname, state, isComplete, completeStep]);

    const handleWelcomeComplete = async () => {
        await completeStep('welcomeSeen');
        setShowWelcome(false);
        // Redirect to API keys to encourage first step
        router.push('/api-keys');
    };

    const handleWelcomeSkip = async () => {
        await skipOnboarding();
        setShowWelcome(false);
    };

    return (
        <>
            {children}

            {/* Welcome Modal */}
            <WelcomeModal
                open={showWelcome}
                onComplete={handleWelcomeComplete}
                onSkip={handleWelcomeSkip}
            />
        </>
    );
}

export default OnboardingWrapper;
