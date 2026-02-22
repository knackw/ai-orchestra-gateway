'use client';

import { useState, useTransition } from 'react';
import { Send, User } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  sendNotificationToUser,
  sendNotificationFromTemplate,
  type NotificationTemplate,
  type NotificationType,
} from '@/lib/actions/admin/notifications';

interface SendNotificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: { id: string; email: string; full_name: string | null }[];
  templates: NotificationTemplate[];
}

export function SendNotificationDialog({
  open,
  onOpenChange,
  users,
  templates,
}: SendNotificationDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  // Manual form
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<NotificationType>('system');

  // Template form
  const [templateUser, setTemplateUser] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [templateVariables, setTemplateVariables] = useState<Record<string, string>>({});

  const selectedTemplateData = templates.find((t) => t.slug === selectedTemplate);

  const handleSendManual = () => {
    if (!selectedUser || !title || !message) {
      toast({
        title: 'Fehler',
        description: 'Bitte füllen Sie alle Felder aus',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      const result = await sendNotificationToUser(selectedUser, {
        title,
        message,
        type,
      });

      if (result.success) {
        toast({
          title: 'Erfolgreich',
          description: 'Benachrichtigung wurde gesendet',
        });
        onOpenChange(false);
        resetForm();
      } else {
        toast({
          title: 'Fehler',
          description: result.error || 'Fehler beim Senden',
          variant: 'destructive',
        });
      }
    });
  };

  const handleSendFromTemplate = () => {
    if (!templateUser || !selectedTemplate) {
      toast({
        title: 'Fehler',
        description: 'Bitte wählen Sie Benutzer und Vorlage aus',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      const result = await sendNotificationFromTemplate(
        templateUser,
        selectedTemplate,
        templateVariables
      );

      if (result.success) {
        toast({
          title: 'Erfolgreich',
          description: 'Benachrichtigung wurde gesendet',
        });
        onOpenChange(false);
        resetForm();
      } else {
        toast({
          title: 'Fehler',
          description: result.error || 'Fehler beim Senden',
          variant: 'destructive',
        });
      }
    });
  };

  const resetForm = () => {
    setSelectedUser('');
    setTitle('');
    setMessage('');
    setType('system');
    setTemplateUser('');
    setSelectedTemplate('');
    setTemplateVariables({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Benachrichtigung senden
          </DialogTitle>
          <DialogDescription>
            Senden Sie eine Benachrichtigung an einen einzelnen Benutzer
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="manual" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Manuell</TabsTrigger>
            <TabsTrigger value="template">Aus Vorlage</TabsTrigger>
          </TabsList>

          <TabsContent value="manual" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Benutzer</Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger>
                  <SelectValue placeholder="Benutzer auswählen..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.full_name || user.email}
                      {user.full_name && (
                        <span className="text-muted-foreground ml-2">
                          ({user.email})
                        </span>
                      )}
                    </SelectItem>
                  ))}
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

            <div className="space-y-2">
              <Label>Titel</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Benachrichtigungstitel..."
              />
            </div>

            <div className="space-y-2">
              <Label>Nachricht</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nachrichtentext..."
                rows={4}
              />
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleSendManual} disabled={isPending}>
                <Send className="h-4 w-4 mr-2" />
                {isPending ? 'Wird gesendet...' : 'Senden'}
              </Button>
            </DialogFooter>
          </TabsContent>

          <TabsContent value="template" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Benutzer</Label>
              <Select value={templateUser} onValueChange={setTemplateUser}>
                <SelectTrigger>
                  <SelectValue placeholder="Benutzer auswählen..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.full_name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Vorlage</Label>
              <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                <SelectTrigger>
                  <SelectValue placeholder="Vorlage auswählen..." />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template.slug} value={template.slug}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedTemplateData && (
              <>
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <p className="font-medium">{selectedTemplateData.title_template}</p>
                  <p className="text-muted-foreground mt-1">
                    {selectedTemplateData.message_template}
                  </p>
                </div>

                {selectedTemplateData.variables.length > 0 && (
                  <div className="space-y-3">
                    <Label>Variablen</Label>
                    {selectedTemplateData.variables.map((variable) => (
                      <div key={variable} className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          {`{{${variable}}}`}
                        </Label>
                        <Input
                          value={templateVariables[variable] || ''}
                          onChange={(e) =>
                            setTemplateVariables((prev) => ({
                              ...prev,
                              [variable]: e.target.value,
                            }))
                          }
                          placeholder={`Wert für ${variable}...`}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleSendFromTemplate} disabled={isPending}>
                <Send className="h-4 w-4 mr-2" />
                {isPending ? 'Wird gesendet...' : 'Senden'}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
