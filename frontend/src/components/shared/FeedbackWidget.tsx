'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import {
    MessageSquarePlus,
    Bug,
    Lightbulb,
    ThumbsUp,
    Send,
    Loader2,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * LAUNCH-003: Feedback Widget
 * 
 * Floating feedback button with modal for collecting user feedback.
 * Only visible when NEXT_PUBLIC_BETA_MODE=true
 */

type FeedbackType = 'bug' | 'feature' | 'improvement' | 'general';

interface FeedbackWidgetProps {
    className?: string;
    position?: 'bottom-right' | 'bottom-left';
}

const FEEDBACK_TYPES: { value: FeedbackType; label: string; icon: React.ReactNode }[] = [
    { value: 'bug', label: 'Bug Report', icon: <Bug className="h-4 w-4" /> },
    { value: 'feature', label: 'Feature Request', icon: <Lightbulb className="h-4 w-4" /> },
    { value: 'improvement', label: 'Improvement', icon: <ThumbsUp className="h-4 w-4" /> },
    { value: 'general', label: 'General Feedback', icon: <MessageSquarePlus className="h-4 w-4" /> },
];

export function FeedbackWidget({ className, position = 'bottom-right' }: FeedbackWidgetProps) {
    const t = useTranslations('feedback');
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedbackType, setFeedbackType] = useState<FeedbackType>('general');
    const [message, setMessage] = useState('');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const getText = (key: string, fallback: string): string => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    // Only show in beta mode
    const isBetaMode = process.env.NEXT_PUBLIC_BETA_MODE === 'true';

    if (!mounted || !isBetaMode) {
        return null;
    }

    const handleSubmit = async () => {
        if (!message.trim()) {
            toast({
                title: getText('error.empty', 'Please enter your feedback'),
                variant: 'destructive',
            });
            return;
        }

        setIsSubmitting(true);

        try {
            // TODO: Replace with actual API call
            // await fetch('/api/feedback', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify({ type: feedbackType, message, page: window.location.pathname }),
            // });

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            toast({
                title: getText('success.title', 'Thank you!'),
                description: getText('success.message', 'Your feedback has been submitted.'),
            });

            setIsOpen(false);
            setMessage('');
            setFeedbackType('general');
        } catch (error) {
            toast({
                title: getText('error.submit', 'Failed to submit feedback'),
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const positionClasses = position === 'bottom-right'
        ? 'right-6 bottom-6'
        : 'left-6 bottom-6';

    return (
        <>
            {/* Floating Button */}
            <Button
                onClick={() => setIsOpen(true)}
                size="lg"
                className={cn(
                    'fixed z-50 rounded-full shadow-lg',
                    'bg-primary hover:bg-primary/90',
                    'h-14 w-14 p-0',
                    'transition-transform hover:scale-105',
                    positionClasses,
                    className
                )}
                aria-label={getText('button.label', 'Send Feedback')}
            >
                <MessageSquarePlus className="h-6 w-6" />
            </Button>

            {/* Feedback Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <MessageSquarePlus className="h-5 w-5 text-primary" />
                            {getText('title', 'Send Feedback')}
                        </DialogTitle>
                        <DialogDescription>
                            {getText('description', 'Help us improve by sharing your thoughts.')}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Feedback Type */}
                        <div className="space-y-2">
                            <Label>{getText('type.label', 'Feedback Type')}</Label>
                            <RadioGroup
                                value={feedbackType}
                                onValueChange={(value) => setFeedbackType(value as FeedbackType)}
                                className="grid grid-cols-2 gap-2"
                            >
                                {FEEDBACK_TYPES.map((type) => (
                                    <div key={type.value}>
                                        <RadioGroupItem
                                            value={type.value}
                                            id={type.value}
                                            className="sr-only peer"
                                        />
                                        <Label
                                            htmlFor={type.value}
                                            className={cn(
                                                'flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer',
                                                'transition-colors hover:bg-muted/50',
                                                'peer-checked:border-primary peer-checked:bg-primary/5'
                                            )}
                                        >
                                            {type.icon}
                                            <span className="text-sm">{type.label}</span>
                                        </Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>

                        {/* Message */}
                        <div className="space-y-2">
                            <Label htmlFor="feedback-message">
                                {getText('message.label', 'Your Feedback')}
                            </Label>
                            <Textarea
                                id="feedback-message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder={getText('message.placeholder', 'Tell us what you think...')}
                                rows={4}
                                className="resize-none"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsOpen(false)}
                            disabled={isSubmitting}
                        >
                            {getText('button.cancel', 'Cancel')}
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting || !message.trim()}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    {getText('button.sending', 'Sending...')}
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" />
                                    {getText('button.send', 'Send Feedback')}
                                </>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

export default FeedbackWidget;
