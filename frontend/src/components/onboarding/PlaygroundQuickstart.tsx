'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useOnboardingContext } from '@/components/providers/onboarding-provider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Sparkles,
    X,
    Lightbulb,
    Send,
    ArrowRight,
    PartyPopper,
    Rocket,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Confetti from 'react-confetti';

interface PlaygroundQuickstartBannerProps {
    onTryExample?: (prompt: string) => void;
    className?: string;
}

const EXAMPLE_PROMPTS = [
    {
        id: 'translate',
        icon: '🌍',
        titleKey: 'examples.translate.title',
        promptKey: 'examples.translate.prompt',
        defaultTitle: 'Translate text',
        defaultPrompt: 'Translate "Hello, how are you?" to German, French, and Spanish.',
    },
    {
        id: 'summarize',
        icon: '📝',
        titleKey: 'examples.summarize.title',
        promptKey: 'examples.summarize.prompt',
        defaultTitle: 'Summarize text',
        defaultPrompt: 'Summarize this in 3 bullet points: AI is transforming how businesses operate by automating repetitive tasks, enhancing decision-making with data analytics, and improving customer experiences through personalization.',
    },
    {
        id: 'code',
        icon: '💻',
        titleKey: 'examples.code.title',
        promptKey: 'examples.code.prompt',
        defaultTitle: 'Write code',
        defaultPrompt: 'Write a JavaScript function that validates an email address using regex. Include examples of valid and invalid inputs.',
    },
    {
        id: 'creative',
        icon: '✨',
        titleKey: 'examples.creative.title',
        promptKey: 'examples.creative.prompt',
        defaultTitle: 'Be creative',
        defaultPrompt: 'Write a short, catchy tagline for an AI-powered legal compliance platform.',
    },
];

/**
 * ONBOARD-PLAY: Playground Quickstart Banner
 * 
 * Shows example prompts and guides new users through their first AI request.
 * Includes celebration animation when first request is completed.
 */
export function PlaygroundQuickstartBanner({
    onTryExample,
    className,
}: PlaygroundQuickstartBannerProps) {
    const t = useTranslations('onboarding.playgroundQuickstart');
    const { state, completeStep } = useOnboardingContext();
    const [dismissed, setDismissed] = useState(false);
    const [showCelebration, setShowCelebration] = useState(false);

    // Don't show if onboarding is complete or banner dismissed
    if (!state || state.isComplete || state.steps.playgroundUsed || dismissed) {
        return null;
    }

    const handleTryExample = (prompt: string) => {
        if (onTryExample) {
            onTryExample(prompt);
        }
    };

    const handleDismiss = () => {
        setDismissed(true);
    };

    // Get translation with fallback
    const getText = (key: string, fallback: string) => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    return (
        <div className={cn('relative', className)}>
            {/* Celebration Confetti */}
            {showCelebration && (
                <Confetti
                    width={window.innerWidth}
                    height={window.innerHeight}
                    recycle={false}
                    numberOfPieces={200}
                    gravity={0.3}
                />
            )}

            <Alert className="border-primary/30 bg-gradient-to-r from-primary/5 to-primary/10">
                {/* Close Button */}
                <button
                    onClick={handleDismiss}
                    className="absolute top-3 right-3 p-1 rounded-full hover:bg-muted/50 transition-colors"
                    aria-label={getText('dismiss', 'Dismiss')}
                >
                    <X className="h-4 w-4 text-muted-foreground" />
                </button>

                <Rocket className="h-5 w-5 text-primary" />
                <AlertTitle className="text-lg font-semibold flex items-center gap-2">
                    {getText('title', 'Ready for your first AI request?')}
                    <Sparkles className="h-4 w-4 text-primary" />
                </AlertTitle>
                <AlertDescription className="mt-2">
                    <p className="text-muted-foreground mb-4">
                        {getText('description', 'Try one of these example prompts to see the AI in action, or write your own!')}
                    </p>

                    {/* Example Prompts Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                        {EXAMPLE_PROMPTS.map((example) => (
                            <button
                                key={example.id}
                                onClick={() => handleTryExample(getText(example.promptKey, example.defaultPrompt))}
                                className="flex items-center gap-3 p-3 rounded-lg border bg-background hover:bg-muted/50 transition-colors text-left group"
                            >
                                <span className="text-xl">{example.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">
                                        {getText(example.titleKey, example.defaultTitle)}
                                    </p>
                                </div>
                                <Send className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            </button>
                        ))}
                    </div>

                    {/* Tip */}
                    <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                        <Lightbulb className="h-4 w-4 mt-0.5 text-yellow-500 flex-shrink-0" />
                        <p>
                            {getText('tip', 'Tip: Select a model from the panel on the right, then type your prompt or click an example above.')}
                        </p>
                    </div>
                </AlertDescription>
            </Alert>
        </div>
    );
}

/**
 * First Request Celebration Component
 * Shows when user completes their first AI request
 */
interface FirstRequestCelebrationProps {
    show: boolean;
    onComplete: () => void;
}

export function FirstRequestCelebration({ show, onComplete }: FirstRequestCelebrationProps) {
    const t = useTranslations('onboarding.playgroundQuickstart');
    const router = useRouter();

    if (!show) return null;

    const getText = (key: string, fallback: string) => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            {/* Confetti */}
            <Confetti
                width={window.innerWidth}
                height={window.innerHeight}
                recycle={false}
                numberOfPieces={300}
                gravity={0.2}
            />

            {/* Celebration Card */}
            <div className="bg-background border rounded-xl shadow-2xl p-8 max-w-md mx-4 text-center animate-in zoom-in-95 fade-in duration-300">
                <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                    <PartyPopper className="h-8 w-8 text-green-500" />
                </div>

                <h2 className="text-2xl font-bold mb-2">
                    {getText('celebration.title', 'Awesome! 🎉')}
                </h2>
                <p className="text-muted-foreground mb-6">
                    {getText('celebration.description', 'You\'ve completed your first AI request! You\'re now ready to build amazing things.')}
                </p>

                <div className="flex flex-col gap-2">
                    <Button onClick={onComplete} className="w-full">
                        {getText('celebration.continue', 'Continue Exploring')}
                        <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => {
                            onComplete();
                            router.push('/dashboard');
                        }}
                        className="w-full"
                    >
                        {getText('celebration.dashboard', 'Go to Dashboard')}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default PlaygroundQuickstartBanner;
