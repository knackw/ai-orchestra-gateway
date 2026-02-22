'use client';

import { useOnboardingContext } from '@/components/providers/onboarding-provider';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
    CheckCircle2,
    Circle,
    ArrowRight,
    Rocket,
    X,
} from 'lucide-react';

interface OnboardingProgressProps {
    className?: string;
    showCard?: boolean;
    onStepClick?: (stepKey: string) => void;
}

/**
 * Onboarding Progress Tracker
 * 
 * Displays onboarding completion status as a checklist with progress bar
 */
export function OnboardingProgress({
    className,
    showCard = true,
    onStepClick,
}: OnboardingProgressProps) {
    const {
        steps,
        progress,
        completedCount,
        totalSteps,
        isComplete,
        skipOnboarding,
    } = useOnboardingContext();

    if (isComplete) {
        return null;
    }

    const content = (
        <div className={cn('space-y-4', className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Rocket className="h-5 w-5 text-primary" />
                    <span className="font-medium">Getting Started</span>
                </div>
                <span className="text-sm text-muted-foreground">
                    {completedCount}/{totalSteps} complete
                </span>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-muted-foreground">
                    {progress}% complete
                </p>
            </div>

            {/* Steps */}
            <div className="space-y-2">
                {steps.map((step, index) => (
                    <button
                        key={step.id}
                        onClick={() => onStepClick?.(step.key)}
                        className={cn(
                            'flex items-center gap-3 w-full p-3 rounded-lg text-left transition-colors',
                            step.completed
                                ? 'bg-primary/5 text-muted-foreground'
                                : 'bg-muted/50 hover:bg-muted',
                            onStepClick && !step.completed && 'cursor-pointer hover:bg-muted'
                        )}
                        disabled={step.completed}
                    >
                        <div className="flex-shrink-0">
                            {step.completed ? (
                                <CheckCircle2 className="h-5 w-5 text-primary" />
                            ) : (
                                <Circle className="h-5 w-5 text-muted-foreground" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={cn(
                                'font-medium text-sm',
                                step.completed && 'line-through'
                            )}>
                                {step.title}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                                {step.description}
                            </p>
                        </div>
                        {!step.completed && (
                            <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        )}
                    </button>
                ))}
            </div>

            {/* Skip Button */}
            <Button
                variant="ghost"
                size="sm"
                onClick={skipOnboarding}
                className="w-full text-muted-foreground"
            >
                <X className="h-4 w-4 mr-2" />
                Skip onboarding
            </Button>
        </div>
    );

    if (!showCard) {
        return content;
    }

    return (
        <Card className={className}>
            <CardHeader className="pb-3">
                <CardTitle className="text-lg">Complete Your Setup</CardTitle>
                <CardDescription>
                    Follow these steps to get the most out of AI Orchestra Gateway
                </CardDescription>
            </CardHeader>
            <CardContent>{content}</CardContent>
        </Card>
    );
}

/**
 * Compact version for sidebar or header
 */
export function OnboardingProgressCompact({ className }: { className?: string }) {
    const { progress, completedCount, totalSteps, isComplete } = useOnboardingContext();

    if (isComplete) {
        return null;
    }

    return (
        <div className={cn('flex items-center gap-3', className)}>
            <div className="flex-1">
                <Progress value={progress} className="h-1.5" />
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
                {completedCount}/{totalSteps}
            </span>
        </div>
    );
}

export default OnboardingProgress;
