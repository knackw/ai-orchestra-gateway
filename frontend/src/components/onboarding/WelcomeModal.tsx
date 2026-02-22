'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
    Rocket,
    Key,
    PlayCircle,
    BarChart3,
    ChevronRight,
    ChevronLeft,
    Sparkles,
    Shield,
    Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface WelcomeModalProps {
    open: boolean;
    onComplete: () => void;
    onSkip: () => void;
}

interface Slide {
    icon: React.ReactNode;
    titleKey: string;
    descriptionKey: string;
    features?: string[];
}

const SLIDE_CONFIG: Slide[] = [
    {
        icon: <Rocket className="h-16 w-16 text-primary" />,
        titleKey: 'slides.welcome.title',
        descriptionKey: 'slides.welcome.description',
        features: [
            'slides.welcome.feature1',
            'slides.welcome.feature2',
            'slides.welcome.feature3',
        ],
    },
    {
        icon: <Key className="h-16 w-16 text-primary" />,
        titleKey: 'slides.apiKey.title',
        descriptionKey: 'slides.apiKey.description',
        features: [
            'slides.apiKey.feature1',
            'slides.apiKey.feature2',
            'slides.apiKey.feature3',
        ],
    },
    {
        icon: <PlayCircle className="h-16 w-16 text-primary" />,
        titleKey: 'slides.playground.title',
        descriptionKey: 'slides.playground.description',
        features: [
            'slides.playground.feature1',
            'slides.playground.feature2',
            'slides.playground.feature3',
        ],
    },
    {
        icon: <BarChart3 className="h-16 w-16 text-primary" />,
        titleKey: 'slides.dashboard.title',
        descriptionKey: 'slides.dashboard.description',
        features: [
            'slides.dashboard.feature1',
            'slides.dashboard.feature2',
            'slides.dashboard.feature3',
        ],
    },
];

export function WelcomeModal({ open, onComplete, onSkip }: WelcomeModalProps) {
    const t = useTranslations('onboarding.welcomeModal');
    const [currentSlide, setCurrentSlide] = useState(0);
    const progress = ((currentSlide + 1) / SLIDE_CONFIG.length) * 100;

    // ESC key handler for accessibility
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            onSkip();
        } else if (e.key === 'ArrowRight') {
            handleNext();
        } else if (e.key === 'ArrowLeft') {
            handlePrev();
        }
    }, [onSkip]);

    useEffect(() => {
        if (open) {
            document.addEventListener('keydown', handleKeyDown);
            return () => document.removeEventListener('keydown', handleKeyDown);
        }
    }, [open, handleKeyDown]);

    const handleNext = useCallback(() => {
        if (currentSlide < SLIDE_CONFIG.length - 1) {
            setCurrentSlide((prev) => prev + 1);
        } else {
            onComplete();
        }
    }, [currentSlide, onComplete]);

    const handlePrev = useCallback(() => {
        if (currentSlide > 0) {
            setCurrentSlide((prev) => prev - 1);
        }
    }, [currentSlide]);

    const slideConfig = SLIDE_CONFIG[currentSlide];
    const isLastSlide = currentSlide === SLIDE_CONFIG.length - 1;

    // Get translated content with fallbacks
    const getTranslation = (key: string, fallback: string) => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    return (
        <Dialog open={open} onOpenChange={() => { }}>
            <DialogContent
                className="sm:max-w-[600px] p-0 overflow-hidden"
                onInteractOutside={(e) => e.preventDefault()}
                aria-describedby="onboarding-description"
            >
                {/* Progress Bar */}
                <div className="px-6 pt-6">
                    <Progress value={progress} className="h-2" aria-label={t('progressLabel', { current: currentSlide + 1, total: SLIDE_CONFIG.length })} />
                    <p className="text-xs text-muted-foreground mt-2 text-right">
                        {currentSlide + 1} / {SLIDE_CONFIG.length}
                    </p>
                </div>

                {/* Content */}
                <div className="px-6 py-8" id="onboarding-description">
                    <DialogHeader className="text-center space-y-4">
                        <div className="flex justify-center">
                            <div className="p-4 rounded-full bg-primary/10">
                                {slideConfig.icon}
                            </div>
                        </div>
                        <DialogTitle className="text-2xl">
                            {getTranslation(slideConfig.titleKey, `Slide ${currentSlide + 1}`)}
                        </DialogTitle>
                        <DialogDescription className="text-base max-w-md mx-auto">
                            {getTranslation(slideConfig.descriptionKey, 'Welcome to AI Orchestra Gateway')}
                        </DialogDescription>
                    </DialogHeader>

                    {/* Features List */}
                    {slideConfig.features && (
                        <div className="mt-6 space-y-3" role="list" aria-label={t('featuresLabel', 'Key features')}>
                            {slideConfig.features.map((featureKey, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                                    role="listitem"
                                >
                                    <div className="flex-shrink-0" aria-hidden="true">
                                        {index === 0 && <Sparkles className="h-5 w-5 text-primary" />}
                                        {index === 1 && <Shield className="h-5 w-5 text-primary" />}
                                        {index === 2 && <Zap className="h-5 w-5 text-primary" />}
                                    </div>
                                    <span className="text-sm">{getTranslation(featureKey, `Feature ${index + 1}`)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <div className="px-6 pb-6 flex items-center justify-between border-t pt-4">
                    <Button
                        variant="ghost"
                        onClick={onSkip}
                        className="text-muted-foreground"
                        aria-label={t('skipAriaLabel', 'Skip onboarding')}
                    >
                        {t('skip', 'Skip')}
                    </Button>

                    <div className="flex gap-2">
                        {currentSlide > 0 && (
                            <Button variant="outline" onClick={handlePrev} aria-label={t('backAriaLabel', 'Go to previous slide')}>
                                <ChevronLeft className="h-4 w-4 mr-1" aria-hidden="true" />
                                {t('back', 'Back')}
                            </Button>
                        )}
                        <Button onClick={handleNext} aria-label={isLastSlide ? t('getStartedAriaLabel', 'Complete onboarding and get started') : t('nextAriaLabel', 'Go to next slide')}>
                            {isLastSlide ? (
                                <>
                                    {t('getStarted', 'Get Started')}
                                    <Rocket className="h-4 w-4 ml-2" aria-hidden="true" />
                                </>
                            ) : (
                                <>
                                    {t('next', 'Next')}
                                    <ChevronRight className="h-4 w-4 ml-1" aria-hidden="true" />
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Slide Indicators */}
                <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2" role="tablist" aria-label={t('slideIndicatorsLabel', 'Slide navigation')}>
                    {SLIDE_CONFIG.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            className={cn(
                                'w-2 h-2 rounded-full transition-all',
                                index === currentSlide
                                    ? 'bg-primary w-6'
                                    : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                            )}
                            role="tab"
                            aria-selected={index === currentSlide}
                            aria-label={t('goToSlide', { slide: index + 1 }, `Go to slide ${index + 1}`)}
                        />
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default WelcomeModal;

