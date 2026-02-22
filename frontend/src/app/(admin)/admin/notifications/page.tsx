import { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NotificationsList } from '@/components/admin/notifications/NotificationsList';
import { NotificationPreferences } from '@/components/admin/notifications/NotificationPreferences';
import { NotificationAdmin } from '@/components/admin/notifications/NotificationAdmin';
import { Bell, Settings, Send } from 'lucide-react';
import {
  getNotificationTemplates,
  getBroadcasts,
  getUsersForNotifications,
} from '@/lib/actions/admin/notifications';

export const metadata: Metadata = {
  title: 'Benachrichtigungen | Admin',
  description: 'Verwalten Sie Ihre Benachrichtigungen',
};

export default async function NotificationsPage() {
  const supabase = await createClient();

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Check if user is admin or system_admin based on app_metadata
  const userRole = user.app_metadata?.role || user.user_metadata?.role;
  const isAdmin = userRole === 'admin' || userRole === 'system_admin';

  if (!isAdmin) {
    redirect('/dashboard');
  }

  // Load data for admin panel - catch any errors gracefully
  let templates: Awaited<ReturnType<typeof getNotificationTemplates>>['data'] = [];
  let broadcasts: Awaited<ReturnType<typeof getBroadcasts>>['data'] = [];
  let users: Awaited<ReturnType<typeof getUsersForNotifications>>['data'] = [];

  try {
    const [templatesResult, broadcastsResult, usersResult] = await Promise.all([
      getNotificationTemplates(),
      getBroadcasts(),
      getUsersForNotifications(),
    ]);

    templates = templatesResult.data || [];
    broadcasts = broadcastsResult.data || [];
    users = usersResult.data || [];
  } catch (error) {
    console.error('Error loading notification data:', error);
    // Continue with empty arrays to show the page
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Benachrichtigungen</h1>
          <p className="text-muted-foreground mt-2">
            Verwalten Sie Benachrichtigungen, Vorlagen und Broadcasts
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="send" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
            <TabsTrigger value="send" className="gap-2">
              <Send className="h-4 w-4" />
              Senden
            </TabsTrigger>
            <TabsTrigger value="all" className="gap-2">
              <Bell className="h-4 w-4" />
              Meine
            </TabsTrigger>
            <TabsTrigger value="unread" className="gap-2">
              <Bell className="h-4 w-4" />
              Ungelesen
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Einstellungen
            </TabsTrigger>
          </TabsList>

          {/* Admin Panel - Send & Manage */}
          <TabsContent value="send" className="space-y-4">
            <NotificationAdmin
              templates={templates}
              broadcasts={broadcasts}
              users={users}
            />
          </TabsContent>

          {/* All Notifications */}
          <TabsContent value="all" className="space-y-4">
            <NotificationsList userId={user.id} />
          </TabsContent>

          {/* Unread Notifications */}
          <TabsContent value="unread" className="space-y-4">
            <NotificationsList
              userId={user.id}
              initialFilters={{ is_read: false }}
            />
          </TabsContent>

          {/* Settings */}
          <TabsContent value="settings" className="space-y-4">
            <NotificationPreferences userId={user.id} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
