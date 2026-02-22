'use client';

import { useState, useTransition } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Variable,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import {
  upsertNotificationTemplate,
  deleteNotificationTemplate,
  type NotificationTemplate,
  type NotificationType,
} from '@/lib/actions/admin/notifications';

interface TemplatesManagerProps {
  templates: NotificationTemplate[];
}

export function TemplatesManager({ templates }: TemplatesManagerProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplate | null>(null);

  // Form state
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [titleTemplate, setTitleTemplate] = useState('');
  const [messageTemplate, setMessageTemplate] = useState('');
  const [type, setType] = useState<NotificationType>('system');
  const [variablesText, setVariablesText] = useState('');
  const [isActive, setIsActive] = useState(true);

  const openCreateDialog = () => {
    setEditingTemplate(null);
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (template: NotificationTemplate) => {
    setEditingTemplate(template);
    setSlug(template.slug);
    setName(template.name);
    setDescription(template.description || '');
    setTitleTemplate(template.title_template);
    setMessageTemplate(template.message_template);
    setType(template.type);
    setVariablesText(template.variables.join(', '));
    setIsActive(template.is_active);
    setDialogOpen(true);
  };

  const resetForm = () => {
    setSlug('');
    setName('');
    setDescription('');
    setTitleTemplate('');
    setMessageTemplate('');
    setType('system');
    setVariablesText('');
    setIsActive(true);
  };

  const handleSave = () => {
    if (!slug || !name || !titleTemplate || !messageTemplate) {
      toast({
        title: 'Fehler',
        description: 'Bitte füllen Sie alle Pflichtfelder aus',
        variant: 'destructive',
      });
      return;
    }

    const variables = variablesText
      .split(',')
      .map((v) => v.trim())
      .filter((v) => v.length > 0);

    startTransition(async () => {
      const result = await upsertNotificationTemplate({
        id: editingTemplate?.id,
        slug,
        name,
        description: description || undefined,
        title_template: titleTemplate,
        message_template: messageTemplate,
        type,
        variables,
        is_active: isActive,
      });

      if (result.success) {
        toast({
          title: 'Erfolgreich',
          description: editingTemplate
            ? 'Vorlage wurde aktualisiert'
            : 'Vorlage wurde erstellt',
        });
        setDialogOpen(false);
        resetForm();
      } else {
        toast({
          title: 'Fehler',
          description: result.error || 'Fehler beim Speichern',
          variant: 'destructive',
        });
      }
    });
  };

  const handleDelete = (template: NotificationTemplate) => {
    if (!confirm(`Vorlage "${template.name}" wirklich löschen?`)) {
      return;
    }

    startTransition(async () => {
      const result = await deleteNotificationTemplate(template.id);

      if (result.success) {
        toast({
          title: 'Erfolgreich',
          description: 'Vorlage wurde gelöscht',
        });
      } else {
        toast({
          title: 'Fehler',
          description: result.error || 'Fehler beim Löschen',
          variant: 'destructive',
        });
      }
    });
  };

  const getTypeBadgeColor = (t: NotificationType) => {
    switch (t) {
      case 'billing':
        return 'bg-amber-100 text-amber-800';
      case 'security':
        return 'bg-red-100 text-red-800';
      case 'system':
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Benachrichtigungsvorlagen</CardTitle>
          <CardDescription>
            Vorlagen für automatisierte Benachrichtigungen verwalten
          </CardDescription>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Neue Vorlage
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Typ</TableHead>
              <TableHead>Variablen</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  Keine Vorlagen vorhanden
                </TableCell>
              </TableRow>
            ) : (
              templates.map((template) => (
                <TableRow key={template.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{template.name}</p>
                      {template.description && (
                        <p className="text-xs text-muted-foreground">
                          {template.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs bg-muted px-1 py-0.5 rounded">
                      {template.slug}
                    </code>
                  </TableCell>
                  <TableCell>
                    <Badge className={getTypeBadgeColor(template.type)}>
                      {template.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {template.variables.slice(0, 3).map((v) => (
                        <Badge key={v} variant="outline" className="text-xs">
                          {`{{${v}}}`}
                        </Badge>
                      ))}
                      {template.variables.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{template.variables.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {template.is_active ? (
                      <Badge className="bg-green-100 text-green-800">Aktiv</Badge>
                    ) : (
                      <Badge variant="outline">Inaktiv</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(template)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(template)}
                        disabled={isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? 'Vorlage bearbeiten' : 'Neue Vorlage erstellen'}
            </DialogTitle>
            <DialogDescription>
              Verwenden Sie {`{{variable}}`} als Platzhalter im Titel und Text
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="z.B. Zahlungserinnerung"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug *</Label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                  placeholder="z.B. payment_reminder"
                  disabled={!!editingTemplate}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Beschreibung</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kurze Beschreibung der Vorlage..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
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
                <Label>Status</Label>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setIsActive(!isActive)}
                >
                  {isActive ? (
                    <>
                      <ToggleRight className="h-4 w-4 mr-2 text-green-600" />
                      Aktiv
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-4 w-4 mr-2" />
                      Inaktiv
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Titel-Vorlage *</Label>
              <Input
                value={titleTemplate}
                onChange={(e) => setTitleTemplate(e.target.value)}
                placeholder="z.B. Ihre Rechnung für {{month}} ist fällig"
              />
            </div>

            <div className="space-y-2">
              <Label>Nachricht-Vorlage *</Label>
              <Textarea
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                placeholder="z.B. Bitte begleichen Sie Ihre Rechnung über {{amount}} bis zum {{due_date}}..."
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Variable className="h-4 w-4" />
                Variablen (kommagetrennt)
              </Label>
              <Input
                value={variablesText}
                onChange={(e) => setVariablesText(e.target.value)}
                placeholder="z.B. user_name, amount, due_date"
              />
              <p className="text-xs text-muted-foreground">
                Diese Variablen können beim Senden mit Werten gefüllt werden
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? 'Wird gespeichert...' : 'Speichern'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
