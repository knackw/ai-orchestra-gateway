'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface OnboardingStep {
  id: string;
  key: keyof OnboardingSteps;
  title: string;
  description: string;
  completed: boolean;
}

export interface OnboardingSteps {
  welcomeSeen: boolean;
  apikeyCreated: boolean;
  playgroundUsed: boolean;
  dashboardExplored: boolean;
  planSelected: boolean;
}

export interface OnboardingState {
  isComplete: boolean;
  skippedAt: string | null;
  completedAt: string | null;
  currentStep: number;
  steps: OnboardingSteps;
}

const DEFAULT_STEPS: OnboardingSteps = {
  welcomeSeen: false,
  apikeyCreated: false,
  playgroundUsed: false,
  dashboardExplored: false,
  planSelected: false,
};

const STEP_ORDER: (keyof OnboardingSteps)[] = [
  'welcomeSeen',
  'apikeyCreated',
  'playgroundUsed',
  'dashboardExplored',
  'planSelected',
];

const STEP_INFO: Record<keyof OnboardingSteps, { title: string; description: string }> = {
  welcomeSeen: {
    title: 'Welcome',
    description: 'Learn about AI Orchestra Gateway',
  },
  apikeyCreated: {
    title: 'Create API Key',
    description: 'Generate your first API key',
  },
  playgroundUsed: {
    title: 'Try Playground',
    description: 'Send your first AI request',
  },
  dashboardExplored: {
    title: 'Explore Dashboard',
    description: 'View usage and analytics',
  },
  planSelected: {
    title: 'Choose Plan',
    description: 'Select a pricing plan',
  },
};

export function useOnboarding() {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState<OnboardingState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const supabase = createClient();

  // Fetch onboarding state
  const fetchState = useCallback(async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    try {
      const { data, error: fetchError } = await supabase
        .from('onboarding_state')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (fetchError) {
        // If no row exists, create one
        if (fetchError.code === 'PGRST116') {
          const { data: newData, error: insertError } = await supabase
            .from('onboarding_state')
            .insert({ user_id: user.id })
            .select()
            .single();

          if (insertError) throw insertError;
          
          setState({
            isComplete: false,
            skippedAt: null,
            completedAt: null,
            currentStep: 1,
            steps: DEFAULT_STEPS,
          });
        } else {
          throw fetchError;
        }
      } else if (data) {
        setState({
          isComplete: data.is_complete,
          skippedAt: data.skipped_at,
          completedAt: data.completed_at,
          currentStep: data.current_step,
          steps: {
            welcomeSeen: data.step_welcome_seen,
            apikeyCreated: data.step_apikey_created,
            playgroundUsed: data.step_playground_used,
            dashboardExplored: data.step_dashboard_explored,
            planSelected: data.step_plan_selected,
          },
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch onboarding state'));
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, supabase]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchState();
    }
  }, [isAuthenticated, fetchState]);

  // Complete a step
  const completeStep = useCallback(
    async (stepKey: keyof OnboardingSteps) => {
      if (!user?.id || !state) return;

      const stepIndex = STEP_ORDER.indexOf(stepKey);
      const dbField = `step_${stepKey.replace(/([A-Z])/g, '_$1').toLowerCase()}`;

      try {
        const updates: Record<string, unknown> = {
          [dbField]: true,
          current_step: Math.max(state.currentStep, stepIndex + 2),
        };

        // Check if all steps are complete
        const newSteps = { ...state.steps, [stepKey]: true };
        const allComplete = STEP_ORDER.every((key) => newSteps[key]);
        if (allComplete) {
          updates.is_complete = true;
          updates.completed_at = new Date().toISOString();
        }

        const { error: updateError } = await supabase
          .from('onboarding_state')
          .update(updates)
          .eq('user_id', user.id);

        if (updateError) throw updateError;

        setState((prev) =>
          prev
            ? {
                ...prev,
                steps: newSteps,
                currentStep: Math.max(prev.currentStep, stepIndex + 2),
                isComplete: allComplete,
                completedAt: allComplete ? new Date().toISOString() : prev.completedAt,
              }
            : prev
        );
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to complete step'));
      }
    },
    [user?.id, state, supabase]
  );

  // Skip onboarding
  const skipOnboarding = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { error: updateError } = await supabase
        .from('onboarding_state')
        .update({
          is_complete: true,
          skipped_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setState((prev) =>
        prev
          ? {
              ...prev,
              isComplete: true,
              skippedAt: new Date().toISOString(),
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to skip onboarding'));
    }
  }, [user?.id, supabase]);

  // Reset onboarding (for testing)
  const resetOnboarding = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { error: updateError } = await supabase
        .from('onboarding_state')
        .update({
          is_complete: false,
          skipped_at: null,
          completed_at: null,
          current_step: 1,
          step_welcome_seen: false,
          step_apikey_created: false,
          step_playground_used: false,
          step_dashboard_explored: false,
          step_plan_selected: false,
        })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setState({
        isComplete: false,
        skippedAt: null,
        completedAt: null,
        currentStep: 1,
        steps: DEFAULT_STEPS,
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to reset onboarding'));
    }
  }, [user?.id, supabase]);

  // Calculate progress
  const completedCount = state
    ? STEP_ORDER.filter((key) => state.steps[key]).length
    : 0;
  const progress = Math.round((completedCount / STEP_ORDER.length) * 100);

  // Get steps with metadata
  const stepsWithInfo: OnboardingStep[] = STEP_ORDER.map((key, index) => ({
    id: `step-${index + 1}`,
    key,
    title: STEP_INFO[key].title,
    description: STEP_INFO[key].description,
    completed: state?.steps[key] ?? false,
  }));

  return {
    state,
    isLoading,
    error,
    isComplete: state?.isComplete ?? false,
    isSkipped: !!state?.skippedAt,
    progress,
    completedCount,
    totalSteps: STEP_ORDER.length,
    steps: stepsWithInfo,
    completeStep,
    skipOnboarding,
    resetOnboarding,
    refetch: fetchState,
  };
}

export default useOnboarding;
