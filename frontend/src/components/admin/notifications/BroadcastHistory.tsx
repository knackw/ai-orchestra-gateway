'use client';

import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Megaphone, Users, Shield, CreditCard, Bell } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { NotificationBroadcast, NotificationType } from '@/lib/actions/admin/notifications';

interface BroadcastHistoryProps {
  broadcasts: NotificationBroadcast[];
}

export function BroadcastHistory({ broadcasts }: BroadcastHistoryProps) {
  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'billing':
        return <CreditCard className="h-4 w-4" />;
      case 'security':
        return <Shield className="h-4 w-4" />;
      case 'system':
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getTypeBadgeColor = (type: NotificationType) => {
    switch (type) {
      case 'billing':
        return 'bg-amber-100 text-amber-800';
      case 'security':
        return 'bg-red-100 text-red-800';
      case 'system':
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getAudienceLabel = (audience: string) => {
    switch (audience) {
      case 'all':
        return 'Alle Benutzer';
      case 'admins':
        return 'Administratoren';
      case 'users':
        return 'Normale Benutzer';
      default:
        return audience;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Megaphone className="h-5 w-5" />
          Broadcast-Verlauf
        </CardTitle>
        <CardDescription>
          Alle gesendeten Broadcast-Benachrichtigungen
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titel</TableHead>
              <TableHead>Typ</TableHead>
              <TableHead>Zielgruppe</TableHead>
              <TableHead>Gesendet</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {broadcasts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                  Noch keine Broadcasts gesendet
                </TableCell>
              </TableRow>
            ) : (
              broadcasts.map((broadcast) => (
                <TableRow key={broadcast.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{broadcast.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {broadcast.message}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getTypeBadgeColor(broadcast.type)}>
                      <span className="flex items-center gap-1">
                        {getTypeIcon(broadcast.type)}
                        {broadcast.type}
                      </span>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {getAudienceLabel(broadcast.target_audience)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {broadcast.sent_at ? (
                      <span className="text-sm">
                        {format(new Date(broadcast.sent_at), 'dd.MM.yyyy HH:mm', {
                          locale: de,
                        })}
                      </span>
                    ) : (
                      <Badge variant="outline">Geplant</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
