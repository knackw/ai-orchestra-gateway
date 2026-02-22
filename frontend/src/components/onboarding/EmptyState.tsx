'use client';

import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    FolderOpen,
    Key,
    BarChart3,
    FileText,
    CreditCard,
    Plus,
} from 'lucide-react';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description: string;
    action?: {
        label: string;
        onClick: () => void;
        icon?: ReactNode;
    };
    secondaryAction?: {
        label: string;
        onClick: () => void;
    };
    className?: string;
}

/**
 * Reusable Empty State Component
 * 
 * Displays when a section has no content yet, with CTA to guide users
 */
export function EmptyState({
    icon,
    title,
    description,
    action,
    secondaryAction,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center text-center',
                'p-8 rounded-lg border-2 border-dashed',
                'bg-muted/30',
                className
            )}
        >
            {icon && (
                <div className="mb-4 p-4 rounded-full bg-primary/10 text-primary">
                    {icon}
                </div>
            )}
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-muted-foreground max-w-sm mb-6">{description}</p>
            {action && (
                <div className="flex flex-col sm:flex-row gap-3">
                    <Button onClick={action.onClick}>
                        {action.icon}
                        {action.label}
                    </Button>
                    {secondaryAction && (
                        <Button variant="outline" onClick={secondaryAction.onClick}>
                            {secondaryAction.label}
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

// Predefined Empty States

interface PresetEmptyStateProps {
    onAction: () => void;
}

export function DashboardEmptyState({ onAction }: PresetEmptyStateProps) {
    return (
        <EmptyState
            icon={<BarChart3 className="h-12 w-12" />}
            title="No activity yet"
            description="Get started by creating your first API key and sending a request through the Playground."
            action={{
                label: 'Create API Key',
                onClick: onAction,
                icon: <Plus className="h-4 w-4 mr-2" />,
            }}
        />
    );
}

export function ApiKeysEmptyState({ onAction }: PresetEmptyStateProps) {
    return (
        <EmptyState
            icon={<Key className="h-12 w-12" />}
            title="No API keys"
            description="Create your first API key to start making requests to AI providers."
            action={{
                label: 'Create API Key',
                onClick: onAction,
                icon: <Plus className="h-4 w-4 mr-2" />,
            }}
        />
    );
}

export function UsageEmptyState({ onAction }: PresetEmptyStateProps) {
    return (
        <EmptyState
            icon={<BarChart3 className="h-12 w-12" />}
            title="No usage data"
            description="You haven't made any API requests yet. Try the Playground to see your usage statistics."
            action={{
                label: 'Open Playground',
                onClick: onAction,
                icon: <Plus className="h-4 w-4 mr-2" />,
            }}
        />
    );
}

export function BillingEmptyState({ onAction }: PresetEmptyStateProps) {
    return (
        <EmptyState
            icon={<CreditCard className="h-12 w-12" />}
            title="No active plan"
            description="Choose a plan to unlock more credits and features."
            action={{
                label: 'View Plans',
                onClick: onAction,
                icon: <CreditCard className="h-4 w-4 mr-2" />,
            }}
        />
    );
}

export function InvoicesEmptyState({ onAction }: PresetEmptyStateProps) {
    return (
        <EmptyState
            icon={<FileText className="h-12 w-12" />}
            title="No invoices yet"
            description="Your invoices will appear here once you subscribe to a plan."
            action={{
                label: 'View Plans',
                onClick: onAction,
            }}
        />
    );
}

export default EmptyState;
