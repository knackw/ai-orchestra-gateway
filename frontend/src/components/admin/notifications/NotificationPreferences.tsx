'use client';

import { useState, useEffect } from 'react';
import {
  getPreferences,
  updatePreferences,
  type NotificationType,
} from '@/lib/actions/admin/notifications';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Save, Mail, Bell } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface NotificationPreferencesProps {
  userId: string;
}

interface PreferenceState {
  notification_type: NotificationType;
  email_enabled: boolean;
  in_app_enabled: boolean;
  label: string;
  description: string;
}

const notificationTypesConfig: Record<
  NotificationType,
  { label: string; description: string }
> = {
  post_published: {
    label: 'Beitrag veröffentlicht',
    description: 'Benachrichtigung wenn ein Beitrag erfolgreich veröffentlicht wurde',
  },
  post_failed: {
    label: 'Veröffentlichung fehlgeschlagen',
    description: 'Benachrichtigung bei Fehlern während der Veröffentlichung',
  },
  token_expiring: {
    label: 'Token läuft ab',
    description: 'Warnung wenn ein API-Token bald abläuft',
  },
  seo_warning: {
    label: 'SEO-Warnungen',
    description: 'Warnungen zu SEO-Problemen in Beiträgen',
  },
  weekly_report: {
    label: 'Wöchentlicher Bericht',
    description: 'Zusammenfassung der Aktivitäten der letzten Woche',
  },
  system: {
    label: 'System-Benachrichtigungen',
    description: 'Wichtige System-Updates und Wartungshinweise',
  },
  billing: {
    label: 'Abrechnungs-Benachrichtigungen',
    description: 'Informationen zu Zahlungen und Rechnungen',
  },
  security: {
    label: 'Sicherheits-Benachrichtigungen',
    description: 'Wichtige Sicherheitswarnungen und Hinweise',
  },
};

export function NotificationPreferences({ userId }: NotificationPreferencesProps) {
  const [preferences, setPreferences] = useState<PreferenceState[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Load preferences
  const loadPreferences = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getPreferences(userId);
      if (result.success && result.data) {
        const formattedPreferences: PreferenceState[] = result.data.map((pref) => ({
          notification_type: pref.notification_type,
          email_enabled: pref.email_enabled,
          in_app_enabled: pref.in_app_enabled,
          label: notificationTypesConfig[pref.notification_type]?.label || pref.notification_type,
          description:
            notificationTypesConfig[pref.notification_type]?.description || '',
        }));
        setPreferences(formattedPreferences);
      } else {
        setError(result.error || 'Fehler beim Laden der Einstellungen');
      }
    } catch (err) {
      console.error('Error loading preferences:', err);
      setError('Fehler beim Laden der Einstellungen');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPreferences();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Handle preference change
  const handlePreferenceChange = (
    type: NotificationType,
    field: 'email_enabled' | 'in_app_enabled',
    value: boolean
  ) => {
    setPreferences((prev) =>
      prev.map((pref) =>
        pref.notification_type === type ? { ...pref, [field]: value } : pref
      )
    );
    setSuccess(false);
  };

  // Save preferences
  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await updatePreferences(
        userId,
        preferences.map((pref) => ({
          notification_type: pref.notification_type,
          email_enabled: pref.email_enabled,
          in_app_enabled: pref.in_app_enabled,
        }))
      );

      if (result.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(result.error || 'Fehler beim Speichern der Einstellungen');
      }
    } catch (err) {
      console.error('Error saving preferences:', err);
      setError('Fehler beim Speichern der Einstellungen');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Benachrichtigungseinstellungen</CardTitle>
          <CardDescription>
            Verwalten Sie, wie Sie über Ereignisse benachrichtigt werden möchten
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Error Message */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Success Message */}
          {success && (
            <Alert>
              <AlertDescription>
                Einstellungen erfolgreich gespeichert
              </AlertDescription>
            </Alert>
          )}

          {/* Preferences List */}
          <div className="space-y-6">
            {preferences.map((pref) => (
              <div
                key={pref.notification_type}
                className="flex items-start justify-between gap-4 pb-6 border-b last:border-b-0 last:pb-0"
              >
                <div className="space-y-0.5 flex-1">
                  <Label className="text-base font-medium">{pref.label}</Label>
                  <p className="text-sm text-muted-foreground">
                    {pref.description}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  {/* Email Toggle */}
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <Switch
                      id={`${pref.notification_type}-email`}
                      checked={pref.email_enabled}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange(
                          pref.notification_type,
                          'email_enabled',
                          checked
                        )
                      }
                    />
                    <Label
                      htmlFor={`${pref.notification_type}-email`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      E-Mail
                    </Label>
                  </div>

                  {/* In-App Toggle */}
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-muted-foreground" />
                    <Switch
                      id={`${pref.notification_type}-in-app`}
                      checked={pref.in_app_enabled}
                      onCheckedChange={(checked) =>
                        handlePreferenceChange(
                          pref.notification_type,
                          'in_app_enabled',
                          checked
                        )
                      }
                    />
                    <Label
                      htmlFor={`${pref.notification_type}-in-app`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      In-App
                    </Label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Speichert...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Einstellungen speichern
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hinweis</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong>E-Mail:</strong> Sie erhalten Benachrichtigungen per E-Mail an
            Ihre registrierte Adresse.
          </p>
          <p>
            <strong>In-App:</strong> Benachrichtigungen erscheinen im Dashboard und
            können über die Glocke abgerufen werden.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
