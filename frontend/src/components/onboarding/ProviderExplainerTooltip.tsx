'use client';

import { useTranslations } from 'next-intl';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import {
    Info,
    Brain,
    Server,
    Globe,
    Zap,
    Shield,
    DollarSign,
    Clock,
    FileText,
    Eye,
    Code,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Provider information for tooltips
 */
interface ProviderTooltipData {
    id: string;
    name: string;
    shortName: string;
    icon: React.ReactNode;
    color: string;
    bgColor: string;
    descriptionKey: string;
    defaultDescription: string;
    strengths: {
        key: string;
        icon: React.ReactNode;
        defaultText: string;
    }[];
    models: {
        name: string;
        contextWindow: string;
        speed: 'fast' | 'medium' | 'slow';
        cost: 'low' | 'medium' | 'high';
    }[];
    region: string;
    compliance: string[];
}

const PROVIDER_DATA: Record<string, ProviderTooltipData> = {
    anthropic: {
        id: 'anthropic',
        name: 'Anthropic Claude',
        shortName: 'Claude',
        icon: <Brain className="h-4 w-4" />,
        color: 'text-orange-500',
        bgColor: 'bg-orange-500/10',
        descriptionKey: 'anthropic.description',
        defaultDescription: 'Advanced reasoning and nuanced understanding',
        strengths: [
            { key: 'anthropic.strength1', icon: <FileText className="h-3 w-3" />, defaultText: 'Long documents (200K)' },
            { key: 'anthropic.strength2', icon: <Code className="h-3 w-3" />, defaultText: 'Code generation' },
            { key: 'anthropic.strength3', icon: <Eye className="h-3 w-3" />, defaultText: 'Vision analysis' },
        ],
        models: [
            { name: 'Claude 3.5 Sonnet', contextWindow: '200K', speed: 'fast', cost: 'medium' },
            { name: 'Claude 3 Haiku', contextWindow: '200K', speed: 'fast', cost: 'low' },
        ],
        region: 'EU',
        compliance: ['GDPR', 'SOC2'],
    },
    scaleway: {
        id: 'scaleway',
        name: 'Scaleway EU',
        shortName: 'Scaleway',
        icon: <Server className="h-4 w-4" />,
        color: 'text-purple-500',
        bgColor: 'bg-purple-500/10',
        descriptionKey: 'scaleway.description',
        defaultDescription: '100% EU-hosted open-source models',
        strengths: [
            { key: 'scaleway.strength1', icon: <Shield className="h-3 w-3" />, defaultText: 'Full GDPR compliance' },
            { key: 'scaleway.strength2', icon: <DollarSign className="h-3 w-3" />, defaultText: 'Cost-effective' },
            { key: 'scaleway.strength3', icon: <Zap className="h-3 w-3" />, defaultText: 'No rate limits' },
        ],
        models: [
            { name: 'Llama 3.1 70B', contextWindow: '128K', speed: 'medium', cost: 'low' },
            { name: 'Mistral Large', contextWindow: '32K', speed: 'fast', cost: 'low' },
            { name: 'Mixtral 8x7B', contextWindow: '32K', speed: 'fast', cost: 'low' },
        ],
        region: 'EU (Paris)',
        compliance: ['GDPR', 'HDS', 'SecNumCloud'],
    },
    vertex: {
        id: 'vertex',
        name: 'Google Vertex AI',
        shortName: 'Vertex',
        icon: <Globe className="h-4 w-4" />,
        color: 'text-blue-500',
        bgColor: 'bg-blue-500/10',
        descriptionKey: 'vertex.description',
        defaultDescription: 'Google Gemini with multimodal capabilities',
        strengths: [
            { key: 'vertex.strength1', icon: <Eye className="h-3 w-3" />, defaultText: 'Multimodal (text+image)' },
            { key: 'vertex.strength2', icon: <Clock className="h-3 w-3" />, defaultText: 'Ultra-fast responses' },
            { key: 'vertex.strength3', icon: <Zap className="h-3 w-3" />, defaultText: 'High throughput' },
        ],
        models: [
            { name: 'Gemini Pro', contextWindow: '32K', speed: 'fast', cost: 'medium' },
            { name: 'Gemini Pro Vision', contextWindow: '16K', speed: 'fast', cost: 'medium' },
        ],
        region: 'EU (Frankfurt)',
        compliance: ['GDPR', 'ISO27001'],
    },
};

interface ProviderExplainerTooltipProps {
    providerId: string;
    children: React.ReactNode;
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
}

/**
 * ONBOARD-PLAY-004: Provider Explainer Tooltip
 * 
 * Shows detailed information about an AI provider when hovering/clicking.
 * Helps new users understand the differences between providers.
 */
export function ProviderExplainerTooltip({
    providerId,
    children,
    side = 'right',
    align = 'start',
}: ProviderExplainerTooltipProps) {
    const t = useTranslations('onboarding.providerExplainer');
    const provider = PROVIDER_DATA[providerId];

    if (!provider) {
        return <>{children}</>;
    }

    const getText = (key: string, fallback: string) => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    const getSpeedLabel = (speed: 'fast' | 'medium' | 'slow') => {
        switch (speed) {
            case 'fast': return getText('speed.fast', '⚡ Fast');
            case 'medium': return getText('speed.medium', '🔄 Medium');
            case 'slow': return getText('speed.slow', '🐢 Slow');
        }
    };

    const getCostLabel = (cost: 'low' | 'medium' | 'high') => {
        switch (cost) {
            case 'low': return getText('cost.low', '💚 Low');
            case 'medium': return getText('cost.medium', '💛 Medium');
            case 'high': return getText('cost.high', '💸 High');
        }
    };

    return (
        <TooltipProvider>
            <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                    {children}
                </TooltipTrigger>
                <TooltipContent
                    side={side}
                    align={align}
                    className="w-[320px] p-0 overflow-hidden"
                >
                    {/* Header */}
                    <div className={cn('p-3 border-b', provider.bgColor)}>
                        <div className="flex items-center gap-2">
                            <div className={provider.color}>
                                {provider.icon}
                            </div>
                            <span className="font-semibold">{provider.name}</span>
                            <Badge variant="outline" className="ml-auto text-xs">
                                🇪🇺 {provider.region}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            {getText(provider.descriptionKey, provider.defaultDescription)}
                        </p>
                    </div>

                    {/* Strengths */}
                    <div className="p-3 border-b">
                        <p className="text-xs font-medium text-muted-foreground mb-2">
                            {getText('strengths', 'Strengths')}
                        </p>
                        <div className="flex flex-wrap gap-1">
                            {provider.strengths.map((strength, idx) => (
                                <Badge
                                    key={idx}
                                    variant="secondary"
                                    className="text-xs flex items-center gap-1"
                                >
                                    {strength.icon}
                                    {getText(strength.key, strength.defaultText)}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Models */}
                    <div className="p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-2">
                            {getText('models', 'Available Models')}
                        </p>
                        <div className="space-y-2">
                            {provider.models.map((model, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-center justify-between text-xs bg-muted/50 rounded p-2"
                                >
                                    <span className="font-medium">{model.name}</span>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <span>{model.contextWindow}</span>
                                        <span>•</span>
                                        <span>{getSpeedLabel(model.speed)}</span>
                                        <span>•</span>
                                        <span>{getCostLabel(model.cost)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Compliance Footer */}
                    <div className="px-3 pb-3">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Shield className="h-3 w-3" />
                            <span>{provider.compliance.join(' • ')}</span>
                        </div>
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

/**
 * Simple info button that triggers the provider tooltip
 */
interface ProviderInfoButtonProps {
    providerId: string;
    className?: string;
}

export function ProviderInfoButton({ providerId, className }: ProviderInfoButtonProps) {
    const provider = PROVIDER_DATA[providerId];

    if (!provider) return null;

    return (
        <ProviderExplainerTooltip providerId={providerId}>
            <button
                className={cn(
                    'p-1 rounded-full hover:bg-muted transition-colors',
                    className
                )}
                aria-label={`Info about ${provider.name}`}
            >
                <Info className="h-4 w-4 text-muted-foreground" />
            </button>
        </ProviderExplainerTooltip>
    );
}

/**
 * Provider badge with tooltip
 */
interface ProviderBadgeWithTooltipProps {
    providerId: string;
    showIcon?: boolean;
    className?: string;
}

export function ProviderBadgeWithTooltip({
    providerId,
    showIcon = true,
    className
}: ProviderBadgeWithTooltipProps) {
    const provider = PROVIDER_DATA[providerId];

    if (!provider) return null;

    return (
        <ProviderExplainerTooltip providerId={providerId} side="top">
            <Badge
                variant="outline"
                className={cn(
                    'cursor-help flex items-center gap-1',
                    provider.color,
                    className
                )}
            >
                {showIcon && provider.icon}
                {provider.shortName}
            </Badge>
        </ProviderExplainerTooltip>
    );
}

/**
 * Hook to get provider data
 */
export function useProviderData(providerId: string) {
    return PROVIDER_DATA[providerId] || null;
}

export default ProviderExplainerTooltip;
