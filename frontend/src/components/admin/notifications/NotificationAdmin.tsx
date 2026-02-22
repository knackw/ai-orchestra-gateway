'use client';

import { useState } from 'react';
import { User, FileText, Megaphone } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SendNotificationDialog } from './SendNotificationDialog';
import { SendBroadcastDialog } from './SendBroadcastDialog';
import { TemplatesManager } from './TemplatesManager';
import { BroadcastHistory } from './BroadcastHistory';
import type { NotificationTemplate, NotificationBroadcast } from '@/lib/actions/admin/notifications';

interface NotificationAdminProps {
  templates: NotificationTemplate[];
  broadcasts: NotificationBroadcast[];
  users: { id: string; email: string; full_name: string | null }[];
}

export function NotificationAdmin({
  templates,
  broadcasts,
  users,
}: NotificationAdminProps) {
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [broadcastDialogOpen, setBroadcastDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card
          className="cursor-pointer hover:border-primary transition-colors"
          onClick={() => setSendDialogOpen(true)}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" />
              An Benutzer senden
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Benachrichtigung an einzelne Benutzer senden
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:border-primary transition-colors"
          onClick={() => setBroadcastDialogOpen(true)}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Megaphone className="h-4 w-4" />
              Broadcast senden
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Benachrichtigung an alle Benutzer senden
            </p>
          </CardContent>
        </Card>

        <Card className="bg-muted/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {templates.length} Vorlagen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Automatisierte Benachrichtigungsvorlagen
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList>
          <TabsTrigger value="templates" className="gap-2">
            <FileText className="h-4 w-4" />
            Vorlagen
          </TabsTrigger>
          <TabsTrigger value="broadcasts" className="gap-2">
            <Megaphone className="h-4 w-4" />
            Broadcasts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <TemplatesManager templates={templates} />
        </TabsContent>

        <TabsContent value="broadcasts">
          <BroadcastHistory broadcasts={broadcasts} />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <SendNotificationDialog
        open={sendDialogOpen}
        onOpenChange={setSendDialogOpen}
        users={users}
        templates={templates}
      />

      <SendBroadcastDialog
        open={broadcastDialogOpen}
        onOpenChange={setBroadcastDialogOpen}
      />
    </div>
  );
}
