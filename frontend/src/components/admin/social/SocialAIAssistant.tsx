'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    Sparkles,
    Wand2,
    Hash,
    Target,
    Languages,
    Loader2,
    Copy,
    Check,
    ChevronDown,
    RefreshCw,
    Zap,
    MessageSquare,
    TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * SOCIAL-017: AI Assistant for Social Posts
 * 
 * Provides AI-powered features for social media content:
 * - Text improvement
 * - Hashtag suggestions
 * - Platform optimization
 * - Translation
 */

type AssistantAction = 'improve' | 'hashtags' | 'optimize' | 'translate' | 'shorten' | 'expand';

interface AIAssistantProps {
    content: string;
    platform: string;
    onApply: (newContent: string) => void;
    className?: string;
}

interface GeneratedResult {
    action: AssistantAction;
    result: string;
    hashtags?: string[];
}

// Simulated AI responses for demo (in production, call actual AI API)
const simulateAIResponse = async (
    action: AssistantAction,
    content: string,
    platform: string
): Promise<GeneratedResult> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    switch (action) {
        case 'improve':
            return {
                action,
                result: `✨ ${content.replace(/\./g, '! 🚀').trim()}\n\n💡 Pro-Tipp: Engagement steigt um 40% mit Emojis und klaren CTAs.`,
            };
        case 'hashtags':
            const hashtags = ['#AI', '#Innovation', '#Tech', '#Digital', '#Future', '#KI', '#Automation'].slice(0, 5);
            return {
                action,
                result: content,
                hashtags,
            };
        case 'optimize':
            const platformLimits: Record<string, number> = {
                x: 280,
                linkedin: 3000,
                facebook: 2000,
                instagram: 2200,
            };
            const limit = platformLimits[platform] || 2000;
            const optimized = content.length > limit
                ? content.slice(0, limit - 3) + '...'
                : content;
            return {
                action,
                result: `${optimized}\n\n📊 Optimiert für ${platform.charAt(0).toUpperCase() + platform.slice(1)} (${optimized.length}/${limit} Zeichen)`,
            };
        case 'shorten':
            const words = content.split(' ');
            const shortened = words.slice(0, Math.ceil(words.length * 0.5)).join(' ') + '...';
            return {
                action,
                result: shortened,
            };
        case 'expand':
            return {
                action,
                result: `${content}\n\n🔍 Was bedeutet das für Sie? Lassen Sie uns die wichtigsten Punkte näher betrachten:\n\n✅ Punkt 1: Effizienzsteigerung\n✅ Punkt 2: Kostenoptimierung\n✅ Punkt 3: Zukunftssicherheit\n\n👉 Kontaktieren Sie uns für mehr Informationen!`,
            };
        case 'translate':
            // Simple mock translation
            return {
                action,
                result: content
                    .replace(/und/gi, 'and')
                    .replace(/ist/gi, 'is')
                    .replace(/mit/gi, 'with')
                    .replace(/für/gi, 'for'),
            };
        default:
            return { action, result: content };
    }
};

export function SocialAIAssistant({
    content,
    platform,
    onApply,
    className,
}: AIAssistantProps) {
    const t = useTranslations('marketing.social.aiAssistant');
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<GeneratedResult | null>(null);
    const [copied, setCopied] = useState(false);
    const [selectedAction, setSelectedAction] = useState<AssistantAction | null>(null);

    const getText = (key: string, fallback: string) => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    const actions: { id: AssistantAction; icon: React.ReactNode; label: string; description: string }[] = [
        {
            id: 'improve',
            icon: <Wand2 className="h-4 w-4" />,
            label: getText('actions.improve', 'Text verbessern'),
            description: getText('actions.improveDesc', 'KI optimiert Stil und Engagement'),
        },
        {
            id: 'hashtags',
            icon: <Hash className="h-4 w-4" />,
            label: getText('actions.hashtags', 'Hashtags vorschlagen'),
            description: getText('actions.hashtagsDesc', 'Relevante Hashtags generieren'),
        },
        {
            id: 'optimize',
            icon: <Target className="h-4 w-4" />,
            label: getText('actions.optimize', 'Für Plattform optimieren'),
            description: getText('actions.optimizeDesc', `Für ${platform} anpassen`),
        },
        {
            id: 'shorten',
            icon: <Zap className="h-4 w-4" />,
            label: getText('actions.shorten', 'Kürzen'),
            description: getText('actions.shortenDesc', 'Text auf das Wesentliche reduzieren'),
        },
        {
            id: 'expand',
            icon: <MessageSquare className="h-4 w-4" />,
            label: getText('actions.expand', 'Erweitern'),
            description: getText('actions.expandDesc', 'Mehr Details hinzufügen'),
        },
        {
            id: 'translate',
            icon: <Languages className="h-4 w-4" />,
            label: getText('actions.translate', 'Übersetzen'),
            description: getText('actions.translateDesc', 'Ins Englische übersetzen'),
        },
    ];

    const handleAction = useCallback(async (action: AssistantAction) => {
        if (!content.trim()) return;

        setSelectedAction(action);
        setIsOpen(true);
        setLoading(true);
        setResult(null);

        try {
            const response = await simulateAIResponse(action, content, platform);
            setResult(response);
        } catch (error) {
            console.error('AI Assistant error:', error);
        } finally {
            setLoading(false);
        }
    }, [content, platform]);

    const handleCopy = async () => {
        if (result) {
            await navigator.clipboard.writeText(result.result);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleApply = () => {
        if (result) {
            let finalContent = result.result;
            if (result.hashtags) {
                finalContent += '\n\n' + result.hashtags.join(' ');
            }
            onApply(finalContent);
            setIsOpen(false);
            setResult(null);
        }
    };

    const handleRegenerate = () => {
        if (selectedAction) {
            handleAction(selectedAction);
        }
    };

    return (
        <>
            {/* Main Dropdown Button */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={cn('gap-2', className)}
                        disabled={!content.trim()}
                    >
                        <Sparkles className="h-4 w-4 text-primary" />
                        {getText('button', 'KI-Assistent')}
                        <ChevronDown className="h-3 w-3 opacity-50" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[280px]">
                    {actions.map((action) => (
                        <DropdownMenuItem
                            key={action.id}
                            onClick={() => handleAction(action.id)}
                            className="flex items-start gap-3 p-3 cursor-pointer"
                        >
                            <div className="mt-0.5 text-primary">
                                {action.icon}
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-sm">{action.label}</p>
                                <p className="text-xs text-muted-foreground">{action.description}</p>
                            </div>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Result Dialog */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-primary" />
                            {getText('dialog.title', 'KI-Assistent')}
                        </DialogTitle>
                        <DialogDescription>
                            {selectedAction && actions.find(a => a.id === selectedAction)?.description}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                                <p className="text-sm text-muted-foreground">
                                    {getText('loading', 'KI analysiert Ihren Text...')}
                                </p>
                            </div>
                        ) : result ? (
                            <div className="space-y-4">
                                {/* Result Text */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">
                                            {getText('result', 'Ergebnis')}
                                        </span>
                                        <Badge variant="secondary" className="gap-1">
                                            <TrendingUp className="h-3 w-3" />
                                            {getText('optimized', 'Optimiert')}
                                        </Badge>
                                    </div>
                                    <Textarea
                                        value={result.result}
                                        onChange={(e) => setResult({ ...result, result: e.target.value })}
                                        rows={8}
                                        className="resize-none"
                                    />
                                </div>

                                {/* Hashtags */}
                                {result.hashtags && result.hashtags.length > 0 && (
                                    <div className="space-y-2">
                                        <span className="text-sm font-medium">
                                            {getText('hashtags', 'Empfohlene Hashtags')}
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            {result.hashtags.map((tag) => (
                                                <Badge
                                                    key={tag}
                                                    variant="outline"
                                                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                                                    onClick={() => {
                                                        setResult({
                                                            ...result,
                                                            result: result.result + ' ' + tag,
                                                        });
                                                    }}
                                                >
                                                    {tag}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Info */}
                                <Alert>
                                    <Sparkles className="h-4 w-4" />
                                    <AlertDescription>
                                        {getText('info', 'Sie können den Text vor dem Übernehmen noch anpassen.')}
                                    </AlertDescription>
                                </Alert>
                            </div>
                        ) : null}
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        {result && (
                            <>
                                <div className="flex gap-2 sm:mr-auto">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleRegenerate}
                                        disabled={loading}
                                    >
                                        <RefreshCw className="h-4 w-4 mr-1" />
                                        {getText('regenerate', 'Neu generieren')}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleCopy}
                                    >
                                        {copied ? (
                                            <Check className="h-4 w-4 mr-1" />
                                        ) : (
                                            <Copy className="h-4 w-4 mr-1" />
                                        )}
                                        {copied ? getText('copied', 'Kopiert!') : getText('copy', 'Kopieren')}
                                    </Button>
                                </div>
                                <Button type="button" onClick={handleApply}>
                                    {getText('apply', 'Übernehmen')}
                                </Button>
                            </>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

/**
 * Quick Actions Bar - Inline AI suggestions
 */
interface QuickActionsBarProps {
    content: string;
    platform: string;
    onApply: (newContent: string) => void;
}

export function AIQuickActions({ content, platform, onApply }: QuickActionsBarProps) {
    const [loading, setLoading] = useState<AssistantAction | null>(null);

    const handleQuickAction = async (action: AssistantAction) => {
        if (!content.trim()) return;
        setLoading(action);
        try {
            const result = await simulateAIResponse(action, content, platform);
            let finalContent = result.result;
            if (result.hashtags) {
                finalContent += '\n\n' + result.hashtags.join(' ');
            }
            onApply(finalContent);
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="flex flex-wrap gap-2">
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleQuickAction('improve')}
                disabled={!content.trim() || loading !== null}
                className="text-xs"
            >
                {loading === 'improve' ? (
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                    <Wand2 className="h-3 w-3 mr-1" />
                )}
                Verbessern
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleQuickAction('hashtags')}
                disabled={!content.trim() || loading !== null}
                className="text-xs"
            >
                {loading === 'hashtags' ? (
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                    <Hash className="h-3 w-3 mr-1" />
                )}
                Hashtags
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleQuickAction('shorten')}
                disabled={!content.trim() || loading !== null}
                className="text-xs"
            >
                {loading === 'shorten' ? (
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                    <Zap className="h-3 w-3 mr-1" />
                )}
                Kürzen
            </Button>
        </div>
    );
}

export default SocialAIAssistant;
