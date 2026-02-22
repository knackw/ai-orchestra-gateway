'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { MessageSquare, Send, Star, Bug, Lightbulb, HelpCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

type FeedbackType = 'bug' | 'feature' | 'question' | 'other';
type FeedbackRating = 1 | 2 | 3 | 4 | 5;

interface FeedbackData {
    type: FeedbackType;
    rating?: FeedbackRating;
    subject: string;
    message: string;
    email?: string;
    page?: string;
    userAgent?: string;
}

interface FeedbackWidgetProps {
    buttonVariant?: 'default' | 'outline' | 'ghost' | 'floating';
    className?: string;
}

const feedbackTypes: { value: FeedbackType; label: string; icon: typeof Bug }[] = [
    { value: 'bug', label: 'Report Bug', icon: Bug },
    { value: 'feature', label: 'Feature Request', icon: Lightbulb },
    { value: 'question', label: 'Question', icon: HelpCircle },
    { value: 'other', label: 'Other', icon: MessageSquare },
];

export function FeedbackWidget({ buttonVariant = 'floating', className }: FeedbackWidgetProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const [formData, setFormData] = useState<FeedbackData>({
        type: 'bug',
        subject: '',
        message: '',
        email: '',
    });
    const [rating, setRating] = useState<FeedbackRating | undefined>();

    const handleSubmit = async () => {
        if (!formData.subject.trim() || !formData.message.trim()) {
            toast({
                title: 'Missing Information',
                description: 'Please fill in all required fields.',
                variant: 'destructive',
            });
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    rating,
                    page: typeof window !== 'undefined' ? window.location.pathname : '',
                    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
                    timestamp: new Date().toISOString(),
                }),
            });

            if (response.ok) {
                toast({
                    title: 'Thank you!',
                    description: 'Your feedback has been submitted successfully.',
                });
                resetForm();
                setIsOpen(false);
            } else {
                throw new Error('Failed to submit feedback');
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to submit feedback. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormData({
            type: 'bug',
            subject: '',
            message: '',
            email: '',
        });
        setRating(undefined);
    };

    const selectedType = feedbackTypes.find((t) => t.value === formData.type);
    const TypeIcon = selectedType?.icon || MessageSquare;

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {buttonVariant === 'floating' ? (
                    <button
                        className={cn(
                            'fixed bottom-6 right-6 z-40 flex items-center justify-center',
                            'w-14 h-14 rounded-full bg-primary text-primary-foreground',
                            'shadow-lg hover:shadow-xl transition-all hover:scale-105',
                            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                            className
                        )}
                        aria-label="Send Feedback"
                    >
                        <MessageSquare className="h-6 w-6" />
                    </button>
                ) : (
                    <Button variant={buttonVariant === 'default' ? 'default' : 'outline'} className={className}>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Feedback
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-primary" />
                        Send Feedback
                    </DialogTitle>
                    <DialogDescription>
                        Help us improve AI Orchestra Gateway. Your feedback is valuable!
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                    {/* Feedback Type */}
                    <div className="space-y-2">
                        <Label htmlFor="type">Type</Label>
                        <Select
                            value={formData.type}
                            onValueChange={(value: FeedbackType) =>
                                setFormData((prev) => ({ ...prev, type: value }))
                            }
                        >
                            <SelectTrigger id="type">
                                <SelectValue>
                                    <span className="flex items-center gap-2">
                                        <TypeIcon className="h-4 w-4" />
                                        {selectedType?.label}
                                    </span>
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {feedbackTypes.map((type) => (
                                    <SelectItem key={type.value} value={type.value}>
                                        <span className="flex items-center gap-2">
                                            <type.icon className="h-4 w-4" />
                                            {type.label}
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Rating (optional) */}
                    <div className="space-y-2">
                        <Label>Rating (optional)</Label>
                        <div className="flex gap-1">
                            {([1, 2, 3, 4, 5] as FeedbackRating[]).map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={cn(
                                        'p-1 rounded transition-colors hover:text-yellow-500',
                                        rating && rating >= star ? 'text-yellow-500' : 'text-gray-300'
                                    )}
                                >
                                    <Star className={cn('h-6 w-6', rating && rating >= star && 'fill-current')} />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Subject */}
                    <div className="space-y-2">
                        <Label htmlFor="subject">Subject *</Label>
                        <Input
                            id="subject"
                            placeholder="Brief summary..."
                            value={formData.subject}
                            onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                            maxLength={100}
                        />
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                        <Label htmlFor="message">Message *</Label>
                        <Textarea
                            id="message"
                            placeholder="Describe your feedback in detail..."
                            value={formData.message}
                            onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
                            rows={4}
                            maxLength={2000}
                        />
                    </div>

                    {/* Email (optional) */}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email (optional)</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="your@email.com"
                            value={formData.email}
                            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        />
                        <p className="text-xs text-muted-foreground">
                            Only if you want us to follow up with you
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between pt-4">
                        <Button variant="ghost" onClick={resetForm} disabled={isSubmitting}>
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Clear
                        </Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" />
                                    Send Feedback
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default FeedbackWidget;
