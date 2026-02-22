'use client';

import { useState, useTransition } from 'react';
import { Megaphone, Send } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { sendBroadcast, type NotificationType } from '@/lib/actions/admin/notifications';

interface SendBroadcastDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SendBroadcastDialog({
  open,
  onOpenChange,
}: SendBroadcastDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<NotificationType>('system');
  const [targetAudience, setTargetAudience] = useState<'all' | 'admins' | 'users'>('all');

  const handleSend = () => {
    if (!title || !message) {
      toast({
        title: 'Fehler',
        description: 'Bitte füllen Sie Titel und Nachricht aus',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      const result = await sendBroadcast({
        title,
        message,
        type,
        target_audience: targetAudience,
      });

      if (result.success) {
        toast({
          title: 'Erfolgreich',
          description: 'Broadcast wurde an alle Benutzer gesendet',
        });
        onOpenChange(false);
        setTitle('');
        setMessage('');
        setType('system');
        setTargetAudience('all');
      } else {
        toast({
          title: 'Fehler',
          description: result.error || 'Fehler beim Senden',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            Broadcast senden
          </DialogTitle>
          <DialogDescription>
            Senden Sie eine Benachrichtigung an alle Benutzer
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Zielgruppe</Label>
              <Select
                value={targetAudience}
                onValueChange={(v) => setTargetAudience(v as 'all' | 'admins' | 'users')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Benutzer</SelectItem>
                  <SelectItem value="admins">Nur Administratoren</SelectItem>
                  <SelectItem value="users">Nur normale Benutzer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Typ</Label>
              <Select value={type} onValueChange={(v) => setType(v as NotificationType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="billing">Abrechnung</SelectItem>
                  <SelectItem value="security">Sicherheit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Titel</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z.B. Wichtige Systemmitteilung"
            />
          </div>

          <div className="space-y-2">
            <Label>Nachricht</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Die Nachricht, die alle Benutzer sehen werden..."
              rows={5}
            />
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800">
            <p className="text-sm text-amber-800 dark:text-amber-200">
              <strong>Hinweis:</strong> Diese Nachricht wird sofort an{' '}
              {targetAudience === 'all'
                ? 'alle Benutzer'
                : targetAudience === 'admins'
                ? 'alle Administratoren'
                : 'alle normalen Benutzer'}{' '}
              gesendet und erscheint in deren Benachrichtigungsglocke.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button onClick={handleSend} disabled={isPending}>
            <Send className="h-4 w-4 mr-2" />
            {isPending ? 'Wird gesendet...' : 'Broadcast senden'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
