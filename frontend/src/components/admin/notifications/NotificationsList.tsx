'use client';

import { useState, useEffect } from 'react';
import { NotificationItem } from './NotificationItem';
import {
  getNotifications,
  markAllAsRead,
  deleteAllRead,
  type Notification,
  type NotificationType,
  type NotificationFilters,
} from '@/lib/actions/admin/notifications';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CheckCheck, Trash2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface NotificationsListProps {
  userId: string;
  initialFilters?: NotificationFilters;
}

const notificationTypes: { value: NotificationType | 'all'; label: string }[] = [
  { value: 'all', label: 'Alle Typen' },
  { value: 'post_published', label: 'Beitrag veröffentlicht' },
  { value: 'post_failed', label: 'Fehler' },
  { value: 'token_expiring', label: 'Token läuft ab' },
  { value: 'seo_warning', label: 'SEO-Warnung' },
  { value: 'weekly_report', label: 'Wöchentlicher Bericht' },
  { value: 'system', label: 'System' },
  { value: 'billing', label: 'Abrechnung' },
  { value: 'security', label: 'Sicherheit' },
];

export function NotificationsList({
  userId,
  initialFilters,
}: NotificationsListProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<NotificationFilters>(
    initialFilters || {}
  );

  // Load notifications
  const loadNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getNotifications(userId, filters);
      if (result.success && result.data) {
        setNotifications(result.data);
      } else {
        setError(result.error || 'Fehler beim Laden der Benachrichtigungen');
      }
    } catch (err) {
      console.error('Error loading notifications:', err);
      setError('Fehler beim Laden der Benachrichtigungen');
    } finally {
      setIsLoading(false);
    }
  };

  // Load on mount and filter change
  useEffect(() => {
    loadNotifications();
  }, [userId, filters]);

  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    setIsUpdating(true);
    try {
      const result = await markAllAsRead(userId);
      if (result.success) {
        loadNotifications();
      } else {
        setError(result.error || 'Fehler beim Markieren der Benachrichtigungen');
      }
    } catch (err) {
      console.error('Error marking all as read:', err);
      setError('Fehler beim Markieren der Benachrichtigungen');
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle delete all read
  const handleDeleteAllRead = async () => {
    if (!confirm('Möchten Sie alle gelesenen Benachrichtigungen löschen?')) {
      return;
    }

    setIsUpdating(true);
    try {
      const result = await deleteAllRead(userId);
      if (result.success) {
        loadNotifications();
      } else {
        setError(result.error || 'Fehler beim Löschen der Benachrichtigungen');
      }
    } catch (err) {
      console.error('Error deleting all read:', err);
      setError('Fehler beim Löschen der Benachrichtigungen');
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle filter change
  const handleTypeFilterChange = (value: string) => {
    setFilters((prev) => ({
      ...prev,
      type: value === 'all' ? undefined : (value as NotificationType),
    }));
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const readCount = notifications.filter((n) => n.is_read).length;

  return (
    <div className="space-y-4">
      {/* Filters and Actions */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Select
            value={filters.type || 'all'}
            onValueChange={handleTypeFilterChange}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Typ filtern" />
            </SelectTrigger>
            <SelectContent>
              {notificationTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="text-sm text-muted-foreground">
            {notifications.length} Benachrichtigungen
            {unreadCount > 0 && ` (${unreadCount} ungelesen)`}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllAsRead}
              disabled={isUpdating}
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Alle als gelesen markieren
            </Button>
          )}
          {readCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteAllRead}
              disabled={isUpdating}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Gelesene löschen
            </Button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && notifications.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <CheckCheck className="h-12 w-12 mb-3 opacity-50" />
          <p className="text-lg font-medium">Keine Benachrichtigungen</p>
          <p className="text-sm">Sie haben keine Benachrichtigungen mit diesem Filter</p>
        </div>
      )}

      {/* Notifications List */}
      {!isLoading && notifications.length > 0 && (
        <div className="border rounded-lg divide-y bg-card">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onUpdate={loadNotifications}
            />
          ))}
        </div>
      )}
    </div>
  );
}
