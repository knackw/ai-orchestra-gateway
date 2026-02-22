'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  DollarSign,
  Shield,
  FileText,
  Eye,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  markAsRead,
  deleteNotification,
  type Notification,
  type NotificationType,
} from '@/lib/actions/admin/notifications';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

interface NotificationItemProps {
  notification: Notification;
  compact?: boolean;
  onUpdate?: () => void;
}

// Get icon based on notification type
function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case 'post_published':
      return CheckCircle2;
    case 'post_failed':
      return XCircle;
    case 'token_expiring':
    case 'seo_warning':
      return AlertTriangle;
    case 'weekly_report':
      return FileText;
    case 'billing':
      return DollarSign;
    case 'security':
      return Shield;
    case 'system':
    default:
      return Info;
  }
}

// Get icon color based on notification type
function getNotificationColor(type: NotificationType) {
  switch (type) {
    case 'post_published':
      return 'text-green-500';
    case 'post_failed':
      return 'text-red-500';
    case 'token_expiring':
    case 'seo_warning':
      return 'text-yellow-500';
    case 'weekly_report':
      return 'text-blue-500';
    case 'billing':
      return 'text-purple-500';
    case 'security':
      return 'text-orange-500';
    case 'system':
    default:
      return 'text-gray-500';
  }
}

// Get notification type label
function getNotificationTypeLabel(type: NotificationType): string {
  const labels: Record<NotificationType, string> = {
    post_published: 'Beitrag veröffentlicht',
    post_failed: 'Fehler',
    token_expiring: 'Token läuft ab',
    seo_warning: 'SEO-Warnung',
    weekly_report: 'Wöchentlicher Bericht',
    system: 'System',
    billing: 'Abrechnung',
    security: 'Sicherheit',
  };
  return labels[type];
}

export function NotificationItem({
  notification,
  compact = false,
  onUpdate,
}: NotificationItemProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const Icon = getNotificationIcon(notification.type);
  const iconColor = getNotificationColor(notification.type);

  // Handle mark as read
  const handleMarkAsRead = async () => {
    if (notification.is_read) return;

    setIsUpdating(true);
    try {
      const result = await markAsRead(notification.id);
      if (result.success && onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    setIsUpdating(true);
    try {
      const result = await deleteNotification(notification.id);
      if (result.success && onUpdate) {
        onUpdate();
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  // Format timestamp
  const timeAgo = formatDistanceToNow(new Date(notification.created_at), {
    addSuffix: true,
    locale: de,
  });

  return (
    <div
      className={cn(
        'group relative flex gap-3 p-4 transition-colors hover:bg-muted/50',
        !notification.is_read && 'bg-blue-50/50 dark:bg-blue-950/20',
        compact && 'p-3'
      )}
    >
      {/* Unread indicator */}
      {!notification.is_read && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
      )}

      {/* Icon */}
      <div className={cn('flex-shrink-0 mt-0.5', compact ? 'mt-0' : 'mt-0.5')}>
        <Icon className={cn('h-5 w-5', iconColor)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'text-sm font-medium leading-tight',
                !notification.is_read && 'font-semibold'
              )}
            >
              {notification.title}
            </p>
            {!compact && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {getNotificationTypeLabel(notification.type)}
              </p>
            )}
          </div>
          {!compact && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {!notification.is_read && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={handleMarkAsRead}
                  disabled={isUpdating}
                  title="Als gelesen markieren"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={handleDelete}
                disabled={isUpdating}
                title="Löschen"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <p className={cn('text-sm text-muted-foreground', compact && 'line-clamp-2')}>
          {notification.message}
        </p>

        <p className="text-xs text-muted-foreground">{timeAgo}</p>
      </div>
    </div>
  );
}
