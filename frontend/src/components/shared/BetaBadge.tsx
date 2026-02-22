'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { FlaskConical } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * LAUNCH-002: Beta Badge Component
 * 
 * Shows a "BETA" badge in the header to indicate the app is in beta phase.
 * Only visible when NEXT_PUBLIC_BETA_MODE=true
 */

interface BetaBadgeProps {
    className?: string;
    showTooltip?: boolean;
}

export function BetaBadge({ className, showTooltip = true }: BetaBadgeProps) {
    const t = useTranslations('beta');

    const getText = (key: string, fallback: string): string => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    // Only show in beta mode
    const isBetaMode = process.env.NEXT_PUBLIC_BETA_MODE === 'true';

    if (!isBetaMode) {
        return null;
    }

    const badge = (
        <Badge
            variant="outline"
            className={cn(
                'gap-1 px-2 py-0.5 text-xs font-semibold',
                'bg-orange-500/10 text-orange-600 border-orange-500/30',
                'dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/40',
                'hover:bg-orange-500/20 transition-colors cursor-default',
                className
            )}
        >
            <FlaskConical className="h-3 w-3" />
            BETA
        </Badge>
    );

    if (!showTooltip) {
        return badge;
    }

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    {badge}
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs">
                    <p className="font-medium mb-1">
                        {getText('badge.title', 'Beta Version')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {getText('badge.description', 'You are using the beta version. We welcome your feedback!')}
                    </p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

/**
 * Beta Mode Provider - Check if beta mode is enabled
 */
export function useBetaMode(): boolean {
    return process.env.NEXT_PUBLIC_BETA_MODE === 'true';
}

export default BetaBadge;
