'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    FileText,
    Download,
    Eye,
    MoreHorizontal,
    Loader2,
    Calendar,
    CreditCard,
    CheckCircle,
    Clock,
    AlertCircle,
    XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';

/**
 * BILLING-INVOICE-003: Invoice Dashboard Component
 * 
 * Displays list of invoices with download functionality.
 */

interface Invoice {
    id: string;
    invoice_number: string;
    status: 'draft' | 'pending' | 'paid' | 'overdue' | 'cancelled' | 'refunded';
    created_at: string;
    due_date: string | null;
    paid_at: string | null;
    total_cents: number;
    currency: string;
    credits_purchased: number;
    payment_method: string | null;
}

interface InvoiceListProps {
    tenantId?: string;
    className?: string;
}

// Mock data for demo
const getMockInvoices = (): Invoice[] => [
    {
        id: '1',
        invoice_number: 'INV-2026-00001',
        status: 'paid',
        created_at: '2026-01-05T10:00:00Z',
        due_date: '2026-02-04T10:00:00Z',
        paid_at: '2026-01-05T10:15:00Z',
        total_cents: 4999,
        currency: 'EUR',
        credits_purchased: 7500,
        payment_method: 'stripe',
    },
    {
        id: '2',
        invoice_number: 'INV-2025-00012',
        status: 'paid',
        created_at: '2025-12-15T14:30:00Z',
        due_date: '2026-01-14T14:30:00Z',
        paid_at: '2025-12-15T14:45:00Z',
        total_cents: 2499,
        currency: 'EUR',
        credits_purchased: 3000,
        payment_method: 'paypal',
    },
    {
        id: '3',
        invoice_number: 'INV-2025-00008',
        status: 'paid',
        created_at: '2025-11-20T09:00:00Z',
        due_date: '2025-12-20T09:00:00Z',
        paid_at: '2025-11-20T09:10:00Z',
        total_cents: 999,
        currency: 'EUR',
        credits_purchased: 1000,
        payment_method: 'stripe',
    },
];

export function InvoiceList({ tenantId, className }: InvoiceListProps) {
    const t = useTranslations('billing.invoices');
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);

    const getText = (key: string, fallback: string): string => {
        try {
            return t(key);
        } catch {
            return fallback;
        }
    };

    useEffect(() => {
        const loadInvoices = async () => {
            setLoading(true);
            try {
                // TODO: Replace with actual API call
                // const response = await fetch(`/api/v1/billing/invoices?tenant_id=${tenantId}`);
                // const data = await response.json();
                await new Promise(resolve => setTimeout(resolve, 500));
                setInvoices(getMockInvoices());
            } catch (error) {
                console.error('Failed to load invoices:', error);
            } finally {
                setLoading(false);
            }
        };

        loadInvoices();
    }, [tenantId]);

    const formatAmount = (cents: number, currency: string): string => {
        const amount = cents / 100;
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    const formatDate = (dateStr: string): string => {
        return format(new Date(dateStr), 'dd.MM.yyyy', { locale: de });
    };

    const getStatusBadge = (status: Invoice['status']) => {
        const config: Record<Invoice['status'], { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
            draft: {
                label: getText('status.draft', 'Draft'),
                variant: 'outline',
                icon: <FileText className="h-3 w-3" />,
            },
            pending: {
                label: getText('status.pending', 'Pending'),
                variant: 'secondary',
                icon: <Clock className="h-3 w-3" />,
            },
            paid: {
                label: getText('status.paid', 'Paid'),
                variant: 'default',
                icon: <CheckCircle className="h-3 w-3" />,
            },
            overdue: {
                label: getText('status.overdue', 'Overdue'),
                variant: 'destructive',
                icon: <AlertCircle className="h-3 w-3" />,
            },
            cancelled: {
                label: getText('status.cancelled', 'Cancelled'),
                variant: 'outline',
                icon: <XCircle className="h-3 w-3" />,
            },
            refunded: {
                label: getText('status.refunded', 'Refunded'),
                variant: 'secondary',
                icon: <XCircle className="h-3 w-3" />,
            },
        };

        const { label, variant, icon } = config[status];

        return (
            <Badge variant={variant} className="gap-1">
                {icon}
                {label}
            </Badge>
        );
    };

    const handleDownload = async (invoice: Invoice) => {
        setDownloadingId(invoice.id);
        try {
            // TODO: Replace with actual API call
            // const response = await fetch(`/api/v1/billing/invoices/${invoice.id}/download`);
            // const blob = await response.blob();
            // const url = URL.createObjectURL(blob);
            // window.open(url, '_blank');

            // Mock download
            await new Promise(resolve => setTimeout(resolve, 1000));
            console.log(`Downloading invoice ${invoice.invoice_number}`);
        } finally {
            setDownloadingId(null);
        }
    };

    if (loading) {
        return (
            <Card className={cn('animate-pulse', className)}>
                <CardHeader>
                    <div className="h-6 w-32 bg-muted rounded" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-12 bg-muted rounded" />
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (invoices.length === 0) {
        return (
            <Card className={className}>
                <CardContent className="flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">{getText('empty.title', 'No Invoices Yet')}</p>
                    <p className="text-sm text-muted-foreground">
                        {getText('empty.description', 'Invoices will appear here after your first purchase.')}
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    {getText('title', 'Invoices')}
                </CardTitle>
                <CardDescription>
                    {getText('description', 'View and download your invoices')}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{getText('columns.number', 'Invoice')}</TableHead>
                            <TableHead>{getText('columns.date', 'Date')}</TableHead>
                            <TableHead>{getText('columns.credits', 'Credits')}</TableHead>
                            <TableHead className="text-right">{getText('columns.amount', 'Amount')}</TableHead>
                            <TableHead>{getText('columns.status', 'Status')}</TableHead>
                            <TableHead className="text-right">{getText('columns.actions', 'Actions')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invoices.map((invoice) => (
                            <TableRow key={invoice.id}>
                                <TableCell className="font-medium">
                                    {invoice.invoice_number}
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {formatDate(invoice.created_at)}
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">
                                        {invoice.credits_purchased.toLocaleString()} Credits
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right font-semibold">
                                    {formatAmount(invoice.total_cents, invoice.currency)}
                                </TableCell>
                                <TableCell>
                                    {getStatusBadge(invoice.status)}
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() => handleDownload(invoice)}
                                                disabled={downloadingId === invoice.id}
                                            >
                                                {downloadingId === invoice.id ? (
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                ) : (
                                                    <Download className="h-4 w-4 mr-2" />
                                                )}
                                                {getText('actions.download', 'Download PDF')}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Eye className="h-4 w-4 mr-2" />
                                                {getText('actions.view', 'View Details')}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

/**
 * Payment Method Badge - Shows payment method icon
 */
interface PaymentMethodBadgeProps {
    method: string | null;
}

export function PaymentMethodBadge({ method }: PaymentMethodBadgeProps) {
    if (!method) return null;

    const config: Record<string, { label: string; icon: React.ReactNode }> = {
        stripe: { label: 'Card', icon: <CreditCard className="h-3 w-3" /> },
        paypal: { label: 'PayPal', icon: <span className="text-xs font-bold">PP</span> },
    };

    const { label, icon } = config[method] || { label: method, icon: <CreditCard className="h-3 w-3" /> };

    return (
        <Badge variant="outline" className="gap-1">
            {icon}
            {label}
        </Badge>
    );
}

export default InvoiceList;
