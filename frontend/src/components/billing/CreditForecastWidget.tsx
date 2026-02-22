'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
    TrendingDown,
    TrendingUp,
    AlertTriangle,
    Zap,
    RefreshCw,
    CalendarClock,
    ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

/**
 * BILLING-PROGNOSE-002: Credit Forecast Widget
 * 
 * Shows "Credits will last X more days" with visual representation.
 * Color-coded: Green (>30 days), Yellow (7-30 days), Red (<7 days)
 */

interface CreditForecastData {
    days_remaining: number;
    forecast_date: string | null;
    daily_average: number;
    current_balance: number;
    confidence: number;
    status: 'healthy' | 'warning' | 'critical';
}

interface CreditForecastWidgetProps {
    tenantId?: string;
    className?: string;
    compact?: boolean;
}

// Mock data for demo - in production, fetch from API
const getMockForecast = (): CreditForecastData => ({
    days_remaining: 23,
    forecast_date: '2026-02-02',
    daily_average: 43.5,
    current_balance: 1000,
    confidence: 0.85,
    status: 'warning',
});

export function CreditForecastWidget({
    tenantId,
    className,
    compact = false,
}: CreditForecastWidgetProps) {
    const t = useTranslations('billing.forecast');
    const [forecast, setForecast] = useState<CreditForecastData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const getText = (key: string, fallback: string): string => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    useEffect(() => {
        const loadForecast = async () => {
            setLoading(true);
            setError(null);
            try {
                // TODO: Replace with actual API call
                // const response = await fetch(`/api/v1/billing/forecast?tenant_id=${tenantId}`);
                // const data = await response.json();
                await new Promise(resolve => setTimeout(resolve, 500));
                setForecast(getMockForecast());
            } catch (err) {
                setError('Failed to load forecast');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadForecast();
    }, [tenantId]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'healthy':
                return 'text-green-500';
            case 'warning':
                return 'text-yellow-500';
            case 'critical':
                return 'text-red-500';
            default:
                return 'text-muted-foreground';
        }
    };

    const getStatusBg = (status: string) => {
        switch (status) {
            case 'healthy':
                return 'bg-green-500/10';
            case 'warning':
                return 'bg-yellow-500/10';
            case 'critical':
                return 'bg-red-500/10';
            default:
                return 'bg-muted';
        }
    };

    const getProgressColor = (status: string) => {
        switch (status) {
            case 'healthy':
                return '[&>div]:bg-green-500';
            case 'warning':
                return '[&>div]:bg-yellow-500';
            case 'critical':
                return '[&>div]:bg-red-500';
            default:
                return '';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'healthy':
                return <TrendingUp className="h-4 w-4" />;
            case 'warning':
                return <TrendingDown className="h-4 w-4" />;
            case 'critical':
                return <AlertTriangle className="h-4 w-4" />;
            default:
                return <Zap className="h-4 w-4" />;
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'healthy':
                return getText('status.healthy', 'Healthy');
            case 'warning':
                return getText('status.warning', 'Running Low');
            case 'critical':
                return getText('status.critical', 'Critical');
            default:
                return status;
        }
    };

    // Calculate progress percentage (max 60 days for visual scale)
    const progressValue = forecast
        ? Math.min(100, (forecast.days_remaining / 60) * 100)
        : 0;

    if (loading) {
        return (
            <Card className={cn('animate-pulse', className)}>
                <CardHeader className="pb-2">
                    <div className="h-5 w-32 bg-muted rounded" />
                </CardHeader>
                <CardContent>
                    <div className="h-8 w-20 bg-muted rounded mb-2" />
                    <div className="h-2 w-full bg-muted rounded" />
                </CardContent>
            </Card>
        );
    }

    if (error || !forecast) {
        return (
            <Card className={cn('border-dashed', className)}>
                <CardContent className="flex items-center justify-center py-6">
                    <p className="text-sm text-muted-foreground">{error || 'No data'}</p>
                </CardContent>
            </Card>
        );
    }

    if (compact) {
        return (
            <div className={cn('flex items-center gap-3 p-3 rounded-lg border', getStatusBg(forecast.status), className)}>
                <div className={cn('p-2 rounded-full', getStatusBg(forecast.status))}>
                    {getStatusIcon(forecast.status)}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">
                        {forecast.days_remaining} {getText('daysRemaining', 'days remaining')}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                        ~{forecast.daily_average} {getText('creditsPerDay', 'credits/day')}
                    </p>
                </div>
                <Badge variant="outline" className={getStatusColor(forecast.status)}>
                    {getStatusLabel(forecast.status)}
                </Badge>
            </div>
        );
    }

    return (
        <Card className={className}>
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <CalendarClock className="h-5 w-5 text-primary" />
                        {getText('title', 'Credit Forecast')}
                    </CardTitle>
                    <Badge variant="outline" className={cn('gap-1', getStatusColor(forecast.status))}>
                        {getStatusIcon(forecast.status)}
                        {getStatusLabel(forecast.status)}
                    </Badge>
                </div>
                <CardDescription>
                    {getText('description', 'Based on your usage over the last 30 days')}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Main Metric */}
                <div className="text-center py-4">
                    <div className={cn('text-4xl font-bold', getStatusColor(forecast.status))}>
                        {forecast.days_remaining}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                        {getText('daysRemaining', 'days remaining')}
                    </p>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                    <Progress
                        value={progressValue}
                        className={cn('h-3', getProgressColor(forecast.status))}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{getText('today', 'Today')}</span>
                        <span>
                            {forecast.forecast_date
                                ? new Date(forecast.forecast_date).toLocaleDateString()
                                : getText('indefinite', 'Indefinite')}
                        </span>
                    </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                        <div className="font-semibold text-lg">
                            {forecast.current_balance.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {getText('currentBalance', 'Current Credits')}
                        </div>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                        <div className="font-semibold text-lg">
                            ~{forecast.daily_average}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {getText('dailyUsage', 'Daily Usage')}
                        </div>
                    </div>
                </div>

                {/* Confidence */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                        <RefreshCw className="h-3 w-3" />
                        {getText('confidence', 'Confidence')}: {Math.round(forecast.confidence * 100)}%
                    </span>
                </div>

                {/* CTA for low credits */}
                {forecast.status !== 'healthy' && (
                    <Button asChild className="w-full" variant={forecast.status === 'critical' ? 'destructive' : 'default'}>
                        <Link href="/dashboard/billing">
                            <Zap className="h-4 w-4 mr-2" />
                            {getText('topUp', 'Top Up Credits')}
                            <ArrowRight className="h-4 w-4 ml-2" />
                        </Link>
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}

export default CreditForecastWidget;
