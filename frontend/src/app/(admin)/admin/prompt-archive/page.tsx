'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Archive,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Flag,
  Settings,
  Shield,
  FileText,
  RefreshCw,
} from 'lucide-react';

interface ArchiveSettings {
  tenant_id: string;
  archiving_enabled: boolean;
  archive_prompts: boolean;
  archive_responses: boolean;
  archive_high_risk_only: boolean;
  archive_pii_detected_only: boolean;
  default_retention_days: number;
  auto_flag_high_risk: boolean;
  auto_flag_pii_detected: boolean;
  notify_on_high_risk: boolean;
  notification_email: string | null;
}

interface PromptArchiveEntry {
  id: string;
  generation_id: string;
  request_timestamp: string;
  provider: string;
  model: string;
  tokens_used: number;
  pii_detected: boolean;
  pii_categories: string[];
  pii_count: number;
  risk_level: string;
  review_status: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  prompt_text: string | null;
  response_text: string | null;
}

interface ArchiveStats {
  total: number;
  by_status: Record<string, number>;
  by_risk_level: Record<string, number>;
  pii_detected_count: number;
  pending_review_count: number;
  flagged_count: number;
}

const riskLevelBadge = (level: string) => {
  const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    none: { variant: 'secondary', label: 'Kein Risiko' },
    low: { variant: 'outline', label: 'Niedrig' },
    medium: { variant: 'default', label: 'Mittel' },
    high: { variant: 'destructive', label: 'Hoch' },
  };
  const config = variants[level] || variants.none;
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

const statusBadge = (status: string) => {
  const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'outline', label: 'Ausstehend' },
    reviewed: { variant: 'secondary', label: 'Geprüft' },
    flagged: { variant: 'destructive', label: 'Markiert' },
    corrected: { variant: 'default', label: 'Korrigiert' },
    archived: { variant: 'secondary', label: 'Archiviert' },
  };
  const config = variants[status] || variants.pending;
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export default function PromptArchivePage() {
  const [settings, setSettings] = useState<ArchiveSettings | null>(null);
  const [archives, setArchives] = useState<PromptArchiveEntry[]>([]);
  const [stats, setStats] = useState<ArchiveStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<PromptArchiveEntry | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');

  // Mock tenant ID - in production this would come from auth context
  const tenantId = 'demo-tenant-id';

  useEffect(() => {
    fetchData();
  }, [statusFilter, riskFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // In production, these would be actual API calls
      // For now, using mock data
      setSettings({
        tenant_id: tenantId,
        archiving_enabled: false,
        archive_prompts: false,
        archive_responses: false,
        archive_high_risk_only: true,
        archive_pii_detected_only: false,
        default_retention_days: 90,
        auto_flag_high_risk: true,
        auto_flag_pii_detected: true,
        notify_on_high_risk: false,
        notification_email: null,
      });

      setStats({
        total: 0,
        by_status: { pending: 0, reviewed: 0, flagged: 0, corrected: 0, archived: 0 },
        by_risk_level: { none: 0, low: 0, medium: 0, high: 0 },
        pii_detected_count: 0,
        pending_review_count: 0,
        flagged_count: 0,
      });

      setArchives([]);
    } catch (error) {
      console.error('Failed to fetch archive data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingsChange = (key: keyof ArchiveSettings, value: boolean | number | string) => {
    if (settings) {
      setSettings({ ...settings, [key]: value });
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      // In production, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 500));
      // Show success message
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleReview = async (entryId: string, status: string, notes?: string) => {
    try {
      // In production, this would be an API call
      console.log('Reviewing entry:', entryId, status, notes);
      fetchData();
    } catch (error) {
      console.error('Failed to review entry:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prompt-Archiv</h1>
          <p className="text-muted-foreground">
            DPO-05: Opt-in Archivierung für Human Oversight (EU AI Act Art. 14)
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Shield className="h-3 w-3" />
          GDPR Art. 25 Compliant
        </Badge>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gesamt Archiviert</CardTitle>
            <Archive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ausstehend</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pending_review_count || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Markiert</CardTitle>
            <Flag className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats?.flagged_count || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PII Erkannt</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pii_detected_count || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Archivierungs-Einstellungen
          </CardTitle>
          <CardDescription>
            Konfigurieren Sie das Opt-in für die Prompt-Archivierung.
            Die Archivierung erfordert explizite Zustimmung gemäß DSGVO Art. 6.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Master Switch */}
          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
            <div className="space-y-0.5">
              <Label className="text-base font-medium">Archivierung aktivieren</Label>
              <p className="text-sm text-muted-foreground">
                Master-Schalter für die Prompt-Archivierung
              </p>
            </div>
            <Switch
              checked={settings?.archiving_enabled || false}
              onCheckedChange={(checked) => handleSettingsChange('archiving_enabled', checked)}
            />
          </div>

          {settings?.archiving_enabled && (
            <>
              {/* Content Options */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label>Prompts speichern</Label>
                    <p className="text-sm text-muted-foreground">
                      Sanitized Prompts archivieren
                    </p>
                  </div>
                  <Switch
                    checked={settings?.archive_prompts || false}
                    onCheckedChange={(checked) => handleSettingsChange('archive_prompts', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label>Antworten speichern</Label>
                    <p className="text-sm text-muted-foreground">
                      KI-Antworten archivieren
                    </p>
                  </div>
                  <Switch
                    checked={settings?.archive_responses || false}
                    onCheckedChange={(checked) => handleSettingsChange('archive_responses', checked)}
                  />
                </div>
              </div>

              {/* Filter Options */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label>Nur Hochrisiko</Label>
                    <p className="text-sm text-muted-foreground">
                      Nur Medium/High Risk archivieren
                    </p>
                  </div>
                  <Switch
                    checked={settings?.archive_high_risk_only || false}
                    onCheckedChange={(checked) => handleSettingsChange('archive_high_risk_only', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label>Nur PII-Erkennung</Label>
                    <p className="text-sm text-muted-foreground">
                      Nur bei PII-Fund archivieren
                    </p>
                  </div>
                  <Switch
                    checked={settings?.archive_pii_detected_only || false}
                    onCheckedChange={(checked) => handleSettingsChange('archive_pii_detected_only', checked)}
                  />
                </div>
              </div>

              {/* Retention */}
              <div className="space-y-2">
                <Label>Aufbewahrungsfrist (Tage)</Label>
                <Input
                  type="number"
                  min={1}
                  max={365}
                  value={settings?.default_retention_days || 90}
                  onChange={(e) => handleSettingsChange('default_retention_days', parseInt(e.target.value))}
                  className="max-w-[200px]"
                />
                <p className="text-sm text-muted-foreground">
                  Archive werden nach dieser Zeit automatisch gelöscht (GDPR Art. 5)
                </p>
              </div>

              {/* Auto-Flag Options */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label>Auto-Flag Hochrisiko</Label>
                    <p className="text-sm text-muted-foreground">
                      Hochrisiko-Anfragen automatisch markieren
                    </p>
                  </div>
                  <Switch
                    checked={settings?.auto_flag_high_risk || false}
                    onCheckedChange={(checked) => handleSettingsChange('auto_flag_high_risk', checked)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label>Auto-Flag PII</Label>
                    <p className="text-sm text-muted-foreground">
                      Bei PII-Erkennung automatisch markieren
                    </p>
                  </div>
                  <Switch
                    checked={settings?.auto_flag_pii_detected || false}
                    onCheckedChange={(checked) => handleSettingsChange('auto_flag_pii_detected', checked)}
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end">
            <Button onClick={saveSettings} disabled={saving}>
              {saving ? 'Speichern...' : 'Einstellungen speichern'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Archive Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Archivierte Prompts
          </CardTitle>
          <CardDescription>
            Liste aller archivierten KI-Interaktionen zur manuellen Überprüfung
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Status</SelectItem>
                <SelectItem value="pending">Ausstehend</SelectItem>
                <SelectItem value="flagged">Markiert</SelectItem>
                <SelectItem value="reviewed">Geprüft</SelectItem>
                <SelectItem value="corrected">Korrigiert</SelectItem>
              </SelectContent>
            </Select>

            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Risiko Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Risikostufen</SelectItem>
                <SelectItem value="high">Hoch</SelectItem>
                <SelectItem value="medium">Mittel</SelectItem>
                <SelectItem value="low">Niedrig</SelectItem>
                <SelectItem value="none">Keins</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Aktualisieren
            </Button>
          </div>

          {archives.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Archive className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Keine archivierten Prompts vorhanden.</p>
              <p className="text-sm">Aktivieren Sie die Archivierung, um KI-Interaktionen zu speichern.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Zeitstempel</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Tokens</TableHead>
                  <TableHead>PII</TableHead>
                  <TableHead>Risiko</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aktion</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {archives.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-mono text-sm">
                      {new Date(entry.request_timestamp).toLocaleString('de-DE')}
                    </TableCell>
                    <TableCell>{entry.provider}</TableCell>
                    <TableCell className="font-mono text-xs">{entry.model}</TableCell>
                    <TableCell>{entry.tokens_used}</TableCell>
                    <TableCell>
                      {entry.pii_detected ? (
                        <Badge variant="destructive">Ja ({entry.pii_count})</Badge>
                      ) : (
                        <Badge variant="secondary">Nein</Badge>
                      )}
                    </TableCell>
                    <TableCell>{riskLevelBadge(entry.risk_level)}</TableCell>
                    <TableCell>{statusBadge(entry.review_status)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedEntry(entry)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Archiv-Details</DialogTitle>
            <DialogDescription>
              Generation ID: {selectedEntry?.generation_id}
            </DialogDescription>
          </DialogHeader>

          {selectedEntry && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Provider</Label>
                  <p className="font-medium">{selectedEntry.provider}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Model</Label>
                  <p className="font-medium font-mono text-sm">{selectedEntry.model}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Risikostufe</Label>
                  <p>{riskLevelBadge(selectedEntry.risk_level)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p>{statusBadge(selectedEntry.review_status)}</p>
                </div>
              </div>

              {selectedEntry.pii_detected && (
                <div className="p-4 bg-destructive/10 rounded-lg">
                  <Label className="text-destructive">PII Erkannt</Label>
                  <p className="text-sm">
                    {selectedEntry.pii_count} PII-Instanzen in Kategorien:{' '}
                    {selectedEntry.pii_categories.join(', ')}
                  </p>
                </div>
              )}

              {selectedEntry.prompt_text && (
                <div>
                  <Label className="text-muted-foreground">Prompt (Sanitized)</Label>
                  <pre className="mt-1 p-3 bg-muted rounded-lg text-sm whitespace-pre-wrap">
                    {selectedEntry.prompt_text}
                  </pre>
                </div>
              )}

              {selectedEntry.response_text && (
                <div>
                  <Label className="text-muted-foreground">Antwort</Label>
                  <pre className="mt-1 p-3 bg-muted rounded-lg text-sm whitespace-pre-wrap max-h-48 overflow-auto">
                    {selectedEntry.response_text}
                  </pre>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleReview(selectedEntry?.id || '', 'reviewed')}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Als geprüft markieren
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleReview(selectedEntry?.id || '', 'flagged')}
            >
              <Flag className="h-4 w-4 mr-2" />
              Markieren
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
