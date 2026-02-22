'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
    Key,
    Copy,
    Check,
    AlertTriangle,
    Loader2,
    ArrowRight,
    Sparkles,
    Shield,
    Zap,
    PlayCircle,
    ChevronLeft,
    Globe,
    Brain,
    Server,
    Info,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { createApiKey } from '@/lib/actions/api-keys';
import { useOnboardingContext } from '@/components/providers/onboarding-provider';
import { cn } from '@/lib/utils';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';

interface ApiKeyWizardModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

type WizardStep = 'intro' | 'providers' | 'name' | 'created' | 'next-steps';

// Provider information for ONBOARD-APIKEY-003
interface ProviderInfo {
    id: string;
    name: string;
    icon: React.ReactNode;
    color: string;
    descriptionKey: string;
    defaultDescription: string;
    models: string[];
    features: string[];
    region: string;
    badge?: string;
}

const PROVIDERS: ProviderInfo[] = [
    {
        id: 'anthropic',
        name: 'Anthropic Claude',
        icon: <Brain className="h-6 w-6" />,
        color: 'text-orange-500',
        descriptionKey: 'providers.anthropic.description',
        defaultDescription: 'Advanced reasoning and analysis with Claude 3.5 Sonnet',
        models: ['Claude 3.5 Sonnet', 'Claude 3 Haiku'],
        features: ['200K context', 'Vision', 'Code'],
        region: 'EU',
        badge: 'Recommended',
    },
    {
        id: 'scaleway',
        name: 'Scaleway EU',
        icon: <Server className="h-6 w-6" />,
        color: 'text-purple-500',
        descriptionKey: 'providers.scaleway.description',
        defaultDescription: 'EU-hosted open-source models for GDPR compliance',
        models: ['Llama 3.1', 'Mistral', 'Mixtral'],
        features: ['100% EU', 'Cost-effective', 'Open-source'],
        region: 'EU',
    },
    {
        id: 'vertex',
        name: 'Google Vertex AI',
        icon: <Globe className="h-6 w-6" />,
        color: 'text-blue-500',
        descriptionKey: 'providers.vertex.description',
        defaultDescription: 'Google Gemini models with multimodal capabilities',
        models: ['Gemini Pro', 'Gemini Pro Vision'],
        features: ['Multimodal', 'Fast', 'Scalable'],
        region: 'EU',
    },
];

/**
 * ONBOARD-APIKEY: API Key Wizard Modal
 * 
 * A guided wizard for first-time API key creation during onboarding.
 * Includes provider selection (ONBOARD-APIKEY-003).
 */
export function ApiKeyWizardModal({
    open,
    onOpenChange,
    onSuccess,
}: ApiKeyWizardModalProps) {
    const t = useTranslations('onboarding.apiKeyWizard');
    const router = useRouter();
    const { toast } = useToast();
    const { completeStep } = useOnboardingContext();

    const [step, setStep] = useState<WizardStep>('intro');
    const [name, setName] = useState('');
    const [selectedProviders, setSelectedProviders] = useState<string[]>(['anthropic', 'scaleway', 'vertex']);
    const [loading, setLoading] = useState(false);
    const [createdKey, setCreatedKey] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    // Reset state when modal opens
    useEffect(() => {
        if (open) {
            setStep('intro');
            setName('');
            setSelectedProviders(['anthropic', 'scaleway', 'vertex']);
            setCreatedKey(null);
            setCopied(false);
        }
    }, [open]);

    const getProgress = () => {
        switch (step) {
            case 'intro': return 20;
            case 'providers': return 40;
            case 'name': return 60;
            case 'created': return 80;
            case 'next-steps': return 100;
        }
    };

    const getStepNumber = () => {
        switch (step) {
            case 'intro': return 1;
            case 'providers': return 2;
            case 'name': return 3;
            case 'created': return 4;
            case 'next-steps': return 5;
        }
    };

    const toggleProvider = (providerId: string) => {
        setSelectedProviders(prev =>
            prev.includes(providerId)
                ? prev.filter(p => p !== providerId)
                : [...prev, providerId]
        );
    };

    const handleCreate = async () => {
        if (!name.trim()) {
            toast({
                title: t('error.noName', 'Error'),
                description: t('error.noNameDesc', 'Please enter a name for your API key'),
                variant: 'destructive',
            });
            return;
        }

        setLoading(true);
        try {
            const result = await createApiKey(name.trim());

            if (result.success && result.data) {
                setCreatedKey(result.data.key);
                setStep('created');

                // Mark onboarding step as complete
                await completeStep('apikeyCreated');

                toast({
                    title: t('success.created', 'Success!'),
                    description: t('success.createdDesc', 'Your API key has been created'),
                });

                if (onSuccess) {
                    onSuccess();
                }
            } else {
                toast({
                    title: t('error.createFailed', 'Error'),
                    description: result.error || t('error.createFailedDesc', 'Failed to create API key'),
                    variant: 'destructive',
                });
            }
        } catch {
            toast({
                title: t('error.createFailed', 'Error'),
                description: t('error.createFailedDesc', 'Failed to create API key'),
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = useCallback(async () => {
        if (createdKey) {
            try {
                await navigator.clipboard.writeText(createdKey);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
                toast({
                    title: t('success.copied', 'Copied!'),
                    description: t('success.copiedDesc', 'API key copied to clipboard'),
                });
            } catch {
                toast({
                    title: t('error.copyFailed', 'Error'),
                    description: t('error.copyFailedDesc', 'Failed to copy. Please copy manually.'),
                    variant: 'destructive',
                });
            }
        }
    }, [createdKey, toast, t]);

    const handleGoToPlayground = () => {
        onOpenChange(false);
        router.push('/admin/playground');
    };

    const handleClose = () => {
        onOpenChange(false);
    };

    // Get translation with fallback
    const getText = (key: string, fallback: string) => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    // ESC key handler
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && step !== 'created') {
                handleClose();
            }
        };

        if (open) {
            document.addEventListener('keydown', handleKeyDown);
            return () => document.removeEventListener('keydown', handleKeyDown);
        }
    }, [open, step]);

    return (
        <Dialog open={open} onOpenChange={step === 'created' ? undefined : handleClose}>
            <DialogContent
                className="sm:max-w-[600px] p-0 overflow-hidden"
                onInteractOutside={(e) => {
                    if (step === 'created') e.preventDefault();
                }}
            >
                {/* Progress Bar */}
                <div className="px-6 pt-6">
                    <Progress value={getProgress()} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2 text-right">
                        {getText('stepLabel', `Step ${getStepNumber()} of 5`).replace('{step}', String(getStepNumber())).replace('{total}', '5')}
                    </p>
                </div>

                {/* Step: Intro */}
                {step === 'intro' && (
                    <div className="px-6 py-8">
                        <DialogHeader className="text-center space-y-4">
                            <div className="flex justify-center">
                                <div className="p-4 rounded-full bg-primary/10">
                                    <Key className="h-16 w-16 text-primary" />
                                </div>
                            </div>
                            <DialogTitle className="text-2xl">
                                {getText('intro.title', 'Create Your First API Key')}
                            </DialogTitle>
                            <DialogDescription className="text-base max-w-md mx-auto">
                                {getText('intro.description', 'API keys let you access all AI models through a single, unified interface.')}
                            </DialogDescription>
                        </DialogHeader>

                        {/* Features */}
                        <div className="mt-6 space-y-3">
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Sparkles className="h-5 w-5 text-primary flex-shrink-0" />
                                <span className="text-sm">{getText('intro.feature1', 'One key for all AI providers')}</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Shield className="h-5 w-5 text-primary flex-shrink-0" />
                                <span className="text-sm">{getText('intro.feature2', 'Secure and encrypted')}</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Zap className="h-5 w-5 text-primary flex-shrink-0" />
                                <span className="text-sm">{getText('intro.feature3', 'Track usage per key')}</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-8 flex justify-between">
                            <Button variant="ghost" onClick={handleClose}>
                                {getText('later', 'Later')}
                            </Button>
                            <Button onClick={() => setStep('providers')}>
                                {getText('getStarted', "Let's Go")}
                                <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step: Provider Selection (ONBOARD-APIKEY-003) */}
                {step === 'providers' && (
                    <div className="px-6 py-8">
                        <DialogHeader className="text-center space-y-4">
                            <DialogTitle className="text-2xl">
                                {getText('providers.title', 'Available AI Providers')}
                            </DialogTitle>
                            <DialogDescription className="text-base max-w-md mx-auto">
                                {getText('providers.description', 'Your API key will give you access to these providers. All are EU-compliant.')}
                            </DialogDescription>
                        </DialogHeader>

                        <TooltipProvider>
                            <div className="mt-6 space-y-3">
                                {PROVIDERS.map((provider) => (
                                    <div
                                        key={provider.id}
                                        className={cn(
                                            'relative flex items-start gap-4 p-4 rounded-lg border-2 transition-all cursor-pointer',
                                            selectedProviders.includes(provider.id)
                                                ? 'border-primary bg-primary/5'
                                                : 'border-transparent bg-muted/50 hover:bg-muted'
                                        )}
                                        onClick={() => toggleProvider(provider.id)}
                                    >
                                        {/* Checkbox */}
                                        <div className={cn(
                                            'mt-0.5 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
                                            selectedProviders.includes(provider.id)
                                                ? 'bg-primary border-primary'
                                                : 'border-muted-foreground/30'
                                        )}>
                                            {selectedProviders.includes(provider.id) && (
                                                <Check className="h-3 w-3 text-primary-foreground" />
                                            )}
                                        </div>

                                        {/* Provider Icon */}
                                        <div className={cn('flex-shrink-0', provider.color)}>
                                            {provider.icon}
                                        </div>

                                        {/* Provider Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium">{provider.name}</p>
                                                {provider.badge && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        {provider.badge}
                                                    </Badge>
                                                )}
                                                <Badge variant="outline" className="text-xs">
                                                    🇪🇺 {provider.region}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {getText(provider.descriptionKey, provider.defaultDescription)}
                                            </p>
                                            <div className="flex flex-wrap gap-1 mt-2">
                                                {provider.models.map((model) => (
                                                    <Tooltip key={model}>
                                                        <TooltipTrigger asChild>
                                                            <Badge variant="outline" className="text-xs cursor-help">
                                                                {model}
                                                            </Badge>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>{model} - {provider.features.join(', ')}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Info Tooltip */}
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    className="flex-shrink-0 p-1 rounded-full hover:bg-muted"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <Info className="h-4 w-4 text-muted-foreground" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent side="left" className="max-w-[200px]">
                                                <p className="font-medium mb-1">{provider.name}</p>
                                                <p className="text-xs">{provider.features.join(' • ')}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                ))}
                            </div>
                        </TooltipProvider>

                        {/* Info Note */}
                        <div className="mt-4 flex items-start gap-2 text-sm text-muted-foreground bg-blue-500/10 p-3 rounded-lg">
                            <Info className="h-4 w-4 mt-0.5 text-blue-500 flex-shrink-0" />
                            <p>
                                {getText('providers.note', 'All providers are accessible with a single API key. You can switch between them anytime.')}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex justify-between">
                            <Button variant="ghost" onClick={() => setStep('intro')}>
                                <ChevronLeft className="h-4 w-4 mr-1" />
                                {getText('back', 'Back')}
                            </Button>
                            <Button onClick={() => setStep('name')}>
                                {getText('continue', 'Continue')}
                                <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step: Name */}
                {step === 'name' && (
                    <div className="px-6 py-8">
                        <DialogHeader className="text-center space-y-4">
                            <DialogTitle className="text-2xl">
                                {getText('name.title', 'Name Your API Key')}
                            </DialogTitle>
                            <DialogDescription className="text-base max-w-md mx-auto">
                                {getText('name.description', 'Give your key a descriptive name so you can identify it later.')}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="mt-6 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="key-name">{getText('name.label', 'Key Name')}</Label>
                                <Input
                                    id="key-name"
                                    placeholder={getText('name.placeholder', 'e.g., Production Key, Development Key')}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={loading}
                                    maxLength={100}
                                    autoFocus
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !loading && name.trim()) {
                                            e.preventDefault();
                                            handleCreate();
                                        }
                                    }}
                                />
                                <p className="text-sm text-muted-foreground">
                                    {getText('name.hint', 'Tip: Use names like "Production", "Testing", or "My App"')}
                                </p>
                            </div>

                            {/* Suggested Names */}
                            <div className="flex flex-wrap gap-2">
                                {['Production', 'Development', 'Testing', 'My First Key'].map((suggestion) => (
                                    <button
                                        key={suggestion}
                                        onClick={() => setName(suggestion)}
                                        className={cn(
                                            'px-3 py-1 text-sm rounded-full border transition-colors',
                                            name === suggestion
                                                ? 'bg-primary text-primary-foreground border-primary'
                                                : 'bg-muted/50 hover:bg-muted border-transparent'
                                        )}
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-8 flex justify-between">
                            <Button variant="ghost" onClick={() => setStep('providers')}>
                                <ChevronLeft className="h-4 w-4 mr-1" />
                                {getText('back', 'Back')}
                            </Button>
                            <Button onClick={handleCreate} disabled={loading || !name.trim()}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {loading ? getText('creating', 'Creating...') : getText('createKey', 'Create Key')}
                                {!loading && <Key className="h-4 w-4 ml-2" />}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step: Created */}
                {step === 'created' && createdKey && (
                    <div className="px-6 py-8">
                        <DialogHeader className="text-center space-y-4">
                            <div className="flex justify-center">
                                <div className="p-4 rounded-full bg-green-500/10">
                                    <Check className="h-16 w-16 text-green-500" />
                                </div>
                            </div>
                            <DialogTitle className="text-2xl text-green-600">
                                {getText('created.title', 'API Key Created!')}
                            </DialogTitle>
                            <DialogDescription className="text-base max-w-md mx-auto">
                                {getText('created.description', 'Your API key is ready. Copy it now - you won\'t be able to see it again!')}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="mt-6 space-y-4">
                            <Alert variant="destructive">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertDescription>
                                    {getText('created.warning', 'Save this key securely! It will only be shown once.')}
                                </AlertDescription>
                            </Alert>

                            <div className="space-y-2">
                                <Label>{getText('created.keyLabel', 'Your API Key')}</Label>
                                <div className="flex gap-2">
                                    <Input
                                        value={createdKey}
                                        readOnly
                                        className="font-mono text-sm"
                                    />
                                    <Button
                                        size="icon"
                                        variant={copied ? 'default' : 'outline'}
                                        onClick={handleCopy}
                                        className={copied ? 'bg-green-500 hover:bg-green-600' : ''}
                                    >
                                        {copied ? (
                                            <Check className="h-4 w-4" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-8">
                            <Button
                                onClick={() => setStep('next-steps')}
                                className="w-full"
                                disabled={!copied}
                            >
                                {copied ? getText('continue', 'Continue') : getText('copyFirst', 'Copy key to continue')}
                                {copied && <ArrowRight className="h-4 w-4 ml-2" />}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step: Next Steps */}
                {step === 'next-steps' && (
                    <div className="px-6 py-8">
                        <DialogHeader className="text-center space-y-4">
                            <div className="flex justify-center">
                                <div className="p-4 rounded-full bg-primary/10">
                                    <PlayCircle className="h-16 w-16 text-primary" />
                                </div>
                            </div>
                            <DialogTitle className="text-2xl">
                                {getText('nextSteps.title', 'What\'s Next?')}
                            </DialogTitle>
                            <DialogDescription className="text-base max-w-md mx-auto">
                                {getText('nextSteps.description', 'Try your new API key in the Playground or start integrating it into your app.')}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="mt-6 space-y-3">
                            <button
                                onClick={handleGoToPlayground}
                                className="w-full flex items-center gap-4 p-4 rounded-lg border-2 border-primary bg-primary/5 hover:bg-primary/10 transition-colors text-left"
                            >
                                <div className="p-2 rounded-full bg-primary/10">
                                    <PlayCircle className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <p className="font-medium">{getText('nextSteps.playground', 'Try the Playground')}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {getText('nextSteps.playgroundDesc', 'Send your first AI request without coding')}
                                    </p>
                                </div>
                                <ArrowRight className="h-5 w-5 ml-auto text-primary" />
                            </button>

                            <button
                                onClick={handleClose}
                                className="w-full flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors text-left"
                            >
                                <div className="p-2 rounded-full bg-muted">
                                    <Key className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="font-medium">{getText('nextSteps.dashboard', 'Go to Dashboard')}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {getText('nextSteps.dashboardDesc', 'Manage your keys and view usage')}
                                    </p>
                                </div>
                                <ArrowRight className="h-5 w-5 ml-auto" />
                            </button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default ApiKeyWizardModal;
