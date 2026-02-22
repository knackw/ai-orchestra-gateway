'use client';

import { useState, useEffect } from 'react';
import { Bell, Megaphone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { NotificationItem } from './NotificationItem';
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  getActiveBroadcastsForUser,
  markBroadcastAsRead,
  type Notification,
  type NotificationBroadcast,
} from '@/lib/actions/admin/notifications';
import Link from 'next/link';

interface NotificationBellProps {
  userId: string;
}

export function NotificationBell({ userId }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [broadcasts, setBroadcasts] = useState<NotificationBroadcast[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load notifications, broadcasts and unread count
  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const [notificationsResult, countResult, broadcastsResult] = await Promise.all([
        getNotifications(userId, { limit: 5 }),
        getUnreadCount(userId),
        getActiveBroadcastsForUser(userId),
      ]);

      if (notificationsResult.success && notificationsResult.data) {
        setNotifications(notificationsResult.data);
      }

      if (countResult.success) {
        setUnreadCount(countResult.count);
      }

      if (broadcastsResult.success && broadcastsResult.data) {
        setBroadcasts(broadcastsResult.data);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Dismiss a broadcast
  const handleDismissBroadcast = async (broadcastId: string) => {
    await markBroadcastAsRead(broadcastId, userId);
    setBroadcasts((prev) => prev.filter((b) => b.id !== broadcastId));
  };

  // Total unread count includes broadcasts
  const totalUnread = unreadCount + broadcasts.length;

  // Load on mount and when popover opens
  useEffect(() => {
    loadNotifications();
  }, [userId]);

  // Reload when popover opens
  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    const result = await markAllAsRead(userId);
    if (result.success) {
      setUnreadCount(0);
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      );
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Benachrichtigungen"
        >
          <Bell className="h-5 w-5" />
          {totalUnread > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {totalUnread > 9 ? '9+' : totalUnread}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="font-semibold">Benachrichtigungen</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="h-auto p-1 text-xs"
            >
              Alle gelesen
            </Button>
          )}
        </div>

        <ScrollArea className="h-[400px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              Lädt...
            </div>
          ) : broadcasts.length === 0 && notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mb-2 opacity-50" />
              <p className="text-sm">Keine Benachrichtigungen</p>
            </div>
          ) : (
            <div className="divide-y">
              {/* Broadcasts zuerst anzeigen */}
              {broadcasts.map((broadcast) => (
                <div
                  key={broadcast.id}
                  className="p-4 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <Megaphone className="h-5 w-5 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-sm">{broadcast.title}</p>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => handleDismissBroadcast(broadcast.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {broadcast.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {/* Normale Benachrichtigungen */}
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  compact
                  onUpdate={loadNotifications}
                />
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="border-t px-4 py-3">
          <Link href="/admin/notifications">
            <Button
              variant="ghost"
              className="w-full text-sm"
              onClick={() => setIsOpen(false)}
            >
              Alle anzeigen
            </Button>
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
