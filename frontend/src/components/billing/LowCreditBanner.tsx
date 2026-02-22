'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    AlertTriangle,
    X,
    Zap,
    TrendingDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

/**
 * BILLING-NOTIFY-002: Low Credit Dashboard Banner
 * 
 * Shows a dismissable warning banner when credits are running low.
 * Yellow for warning (7-30 days), Red for critical (<7 days).
 */

interface LowCreditBannerProps {
    daysRemaining?: number;
    currentCredits?: number;
    className?: string;
    onDismiss?: () => void;
}

const SESSION_STORAGE_KEY = 'lowCreditBannerDismissed';

export function LowCreditBanner({
    daysRemaining = 5,
    currentCredits = 100,
    className,
    onDismiss,
}: LowCreditBannerProps) {
    const t = useTranslations('billing.lowCreditBanner');
    const [dismissed, setDismissed] = useState(true); // Start hidden to prevent flash
    const [mounted, setMounted] = useState(false);

    const getText = (key: string, fallback: string): string => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    useEffect(() => {
        setMounted(true);
        // Check session storage for dismiss state
        const wasDismissed = sessionStorage.getItem(SESSION_STORAGE_KEY);
        setDismissed(wasDismissed === 'true');
    }, []);

    const handleDismiss = () => {
        setDismissed(true);
        sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
        onDismiss?.();
    };

    // Don't show if dismissed or credits are healthy
    if (!mounted || dismissed || daysRemaining > 30) {
        return null;
    }

    const isCritical = daysRemaining <= 7;

    return (
        <Alert
            variant={isCritical ? 'destructive' : 'default'}
            className={cn(
                'relative',
                isCritical
                    ? 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                    : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-700 dark:text-yellow-300',
                className
            )}
        >
            {/* Dismiss Button */}
            <button
                onClick={handleDismiss}
                className="absolute top-2 right-2 p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                aria-label={getText('dismiss', 'Dismiss')}
            >
                <X className="h-4 w-4" />
            </button>

            {isCritical ? (
                <AlertTriangle className="h-4 w-4" />
            ) : (
                <TrendingDown className="h-4 w-4" />
            )}

            <AlertTitle className="font-semibold">
                {isCritical
                    ? getText('critical.title', 'Warning! Credits Almost Exhausted')
                    : getText('warning.title', 'Credits Running Low')}
            </AlertTitle>

            <AlertDescription className="mt-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <span>
                        {isCritical
                            ? getText('critical.message', `Only ${daysRemaining} days of credits remaining.`)
                                .replace('{days}', String(daysRemaining))
                            : getText('warning.message', `Approximately ${daysRemaining} days of credits remaining.`)
                                .replace('{days}', String(daysRemaining))}
                    </span>
                    <Button
                        asChild
                        size="sm"
                        variant={isCritical ? 'destructive' : 'default'}
                        className={cn(
                            'whitespace-nowrap',
                            !isCritical && 'bg-yellow-600 hover:bg-yellow-700 text-white'
                        )}
                    >
                        <Link href="/dashboard/billing">
                            <Zap className="h-4 w-4 mr-1" />
                            {getText('topUp', 'Top Up Now')}
                        </Link>
                    </Button>
                </div>
            </AlertDescription>
        </Alert>
    );
}

/**
 * Smart Low Credit Banner - Fetches forecast data automatically
 */
interface SmartLowCreditBannerProps {
    tenantId?: string;
    className?: string;
}

export function SmartLowCreditBanner({ tenantId, className }: SmartLowCreditBannerProps) {
    const [forecast, setForecast] = useState<{
        days_remaining: number;
        current_balance: number;
        status: string;
    } | null>(null);

    useEffect(() => {
        const loadForecast = async () => {
            try {
                // TODO: Replace with actual API call
                // const response = await fetch(`/api/v1/billing/forecast?tenant_id=${tenantId}`);
                // const data = await response.json();
                // setForecast(data);

                // Mock data for demo
                await new Promise(resolve => setTimeout(resolve, 300));
                setForecast({
                    days_remaining: 12,
                    current_balance: 500,
                    status: 'warning',
                });
            } catch (error) {
                console.error('Failed to load credit forecast:', error);
            }
        };

        loadForecast();
    }, [tenantId]);

    if (!forecast || forecast.status === 'healthy') {
        return null;
    }

    return (
        <LowCreditBanner
            daysRemaining={forecast.days_remaining}
            currentCredits={forecast.current_balance}
            className={className}
        />
    );
}

export default LowCreditBanner;
