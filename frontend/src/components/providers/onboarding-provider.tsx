'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useOnboarding, OnboardingStep, OnboardingState } from '@/hooks/useOnboarding';

interface OnboardingContextValue {
    state: OnboardingState | null;
    isLoading: boolean;
    error: Error | null;
    isComplete: boolean;
    isSkipped: boolean;
    progress: number;
    completedCount: number;
    totalSteps: number;
    steps: OnboardingStep[];
    completeStep: (stepKey: keyof OnboardingState['steps']) => Promise<void>;
    skipOnboarding: () => Promise<void>;
    resetOnboarding: () => Promise<void>;
    refetch: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

interface OnboardingProviderProps {
    children: ReactNode;
}

export function OnboardingProvider({ children }: OnboardingProviderProps) {
    const onboarding = useOnboarding();

    return (
        <OnboardingContext.Provider value={onboarding}>
            {children}
        </OnboardingContext.Provider>
    );
}

export function useOnboardingContext() {
    const context = useContext(OnboardingContext);
    if (!context) {
        throw new Error('useOnboardingContext must be used within OnboardingProvider');
    }
    return context;
}

export default OnboardingProvider;
