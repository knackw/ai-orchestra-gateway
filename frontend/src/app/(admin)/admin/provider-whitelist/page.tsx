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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Shield,
  Plus,
  Trash2,
  Edit,
  Save,
  RefreshCw,
  Server,
  Globe,
  Lock,
  AlertTriangle,
} from 'lucide-react';

interface ProviderWhitelistEntry {
  id?: string;
  provider: string;
  is_allowed: boolean;
  eu_only_enforced: boolean;
  max_tokens_limit: number | null;
  rate_limit_override: number | null;
  requires_approval: boolean;
}

interface ProviderInfo {
  name: string;
  displayName: string;
  eu_compliant: boolean;
  description: string;
}

const AVAILABLE_PROVIDERS: ProviderInfo[] = [
  {
    name: 'anthropic',
    displayName: 'Anthropic (Claude)',
    eu_compliant: false,
    description: 'Claude AI Modelle (US-basiert)',
  },
  {
    name: 'scaleway',
    displayName: 'Scaleway (EU)',
    eu_compliant: true,
    description: 'EU-basierte Open-Source Modelle',
  },
  {
    name: 'vertex_claude',
    displayName: 'Vertex AI Claude (EU)',
    eu_compliant: true,
    description: 'Claude via Google Cloud EU',
  },
  {
    name: 'vertex_gemini',
    displayName: 'Vertex AI Gemini (EU)',
    eu_compliant: true,
    description: 'Google Gemini via EU Region',
  },
];

export default function ProviderWhitelistPage() {
  const [whitelist, setWhitelist] = useState<ProviderWhitelistEntry[]>([]);
  const [whitelistMode, setWhitelistMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ProviderWhitelistEntry | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newEntry, setNewEntry] = useState<ProviderWhitelistEntry>({
    provider: '',
    is_allowed: true,
    eu_only_enforced: false,
    max_tokens_limit: null,
    rate_limit_override: null,
    requires_approval: false,
  });

  // Mock tenant ID - in production this would come from auth context
  const tenantId = 'demo-tenant-id';

  useEffect(() => {
    fetchWhitelist();
  }, []);

  const fetchWhitelist = async () => {
    setLoading(true);
    try {
      // In production, this would be an API call
      // For now, starting with empty whitelist (all providers allowed)
      setWhitelist([]);
      setWhitelistMode(false);
    } catch (error) {
      console.error('Failed to fetch whitelist:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveWhitelist = async () => {
    setSaving(true);
    try {
      // In production, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Saving whitelist:', whitelist);
    } catch (error) {
      console.error('Failed to save whitelist:', error);
    } finally {
      setSaving(false);
    }
  };

  const addProvider = () => {
    if (!newEntry.provider) return;

    // Check if provider already exists
    if (whitelist.some(e => e.provider === newEntry.provider)) {
      alert('Provider bereits in der Whitelist');
      return;
    }

    setWhitelist([...whitelist, { ...newEntry, id: `temp-${Date.now()}` }]);
    setWhitelistMode(true);
    setShowAddDialog(false);
    setNewEntry({
      provider: '',
      is_allowed: true,
      eu_only_enforced: false,
      max_tokens_limit: null,
      rate_limit_override: null,
      requires_approval: false,
    });
  };

  const removeProvider = (providerId: string) => {
    setWhitelist(whitelist.filter(e => e.id !== providerId));
    if (whitelist.length === 1) {
      setWhitelistMode(false);
    }
  };

  const updateEntry = (id: string, updates: Partial<ProviderWhitelistEntry>) => {
    setWhitelist(whitelist.map(e =>
      e.id === id ? { ...e, ...updates } : e
    ));
  };

  const getProviderInfo = (providerName: string): ProviderInfo | undefined => {
    return AVAILABLE_PROVIDERS.find(p => p.name === providerName);
  };

  const getAvailableProvidersForAdd = () => {
    const existingProviders = whitelist.map(e => e.provider);
    return AVAILABLE_PROVIDERS.filter(p => !existingProviders.includes(p.name));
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
          <h1 className="text-3xl font-bold tracking-tight">Provider-Whitelist</h1>
          <p className="text-muted-foreground">
            DPO-06: Tenant-spezifische Provider-Zugriffskontrolle
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Shield className="h-3 w-3" />
          Data Governance
        </Badge>
      </div>

      {/* Info Banner */}
      <Card className="bg-muted/50 border-dashed">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Whitelist-Modus</p>
              <p className="text-sm text-muted-foreground">
                {whitelistMode ? (
                  <>
                    <span className="text-destructive font-medium">Aktiv:</span> Nur die unten aufgeführten
                    Provider sind für diesen Tenant erlaubt. Alle anderen werden blockiert.
                  </>
                ) : (
                  <>
                    <span className="text-green-600 font-medium">Inaktiv:</span> Alle Provider sind
                    standardmäßig erlaubt. Fügen Sie Provider hinzu, um den Whitelist-Modus zu aktivieren.
                  </>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Whitelist-Modus</CardTitle>
            <Lock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {whitelistMode ? 'Aktiv' : 'Inaktiv'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Erlaubte Provider</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {whitelist.filter(e => e.is_allowed).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">EU-Only Erzwungen</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {whitelist.filter(e => e.eu_only_enforced).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mit Limits</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {whitelist.filter(e => e.max_tokens_limit || e.rate_limit_override).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Whitelist Configuration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                Provider-Konfiguration
              </CardTitle>
              <CardDescription>
                Konfigurieren Sie erlaubte AI-Provider und deren Einschränkungen
              </CardDescription>
            </div>
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button disabled={getAvailableProvidersForAdd().length === 0}>
                  <Plus className="h-4 w-4 mr-2" />
                  Provider hinzufügen
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Provider zur Whitelist hinzufügen</DialogTitle>
                  <DialogDescription>
                    Wählen Sie einen Provider und konfigurieren Sie die Zugriffseinstellungen
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Provider</Label>
                    <Select
                      value={newEntry.provider}
                      onValueChange={(value) => setNewEntry({ ...newEntry, provider: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Provider wählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableProvidersForAdd().map((provider) => (
                          <SelectItem key={provider.name} value={provider.name}>
                            <div className="flex items-center gap-2">
                              {provider.displayName}
                              {provider.eu_compliant && (
                                <Badge variant="secondary" className="text-xs">EU</Badge>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Zugriff erlaubt</Label>
                      <p className="text-sm text-muted-foreground">
                        Provider für diesen Tenant freischalten
                      </p>
                    </div>
                    <Switch
                      checked={newEntry.is_allowed}
                      onCheckedChange={(checked) => setNewEntry({ ...newEntry, is_allowed: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>EU-Only erzwingen</Label>
                      <p className="text-sm text-muted-foreground">
                        Nur EU-konforme Verarbeitung erlauben
                      </p>
                    </div>
                    <Switch
                      checked={newEntry.eu_only_enforced}
                      onCheckedChange={(checked) => setNewEntry({ ...newEntry, eu_only_enforced: checked })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Max Tokens Limit (optional)</Label>
                    <Input
                      type="number"
                      placeholder="z.B. 4096"
                      value={newEntry.max_tokens_limit || ''}
                      onChange={(e) => setNewEntry({
                        ...newEntry,
                        max_tokens_limit: e.target.value ? parseInt(e.target.value) : null
                      })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Rate Limit Override (Requests/Min, optional)</Label>
                    <Input
                      type="number"
                      placeholder="z.B. 60"
                      value={newEntry.rate_limit_override || ''}
                      onChange={(e) => setNewEntry({
                        ...newEntry,
                        rate_limit_override: e.target.value ? parseInt(e.target.value) : null
                      })}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                    Abbrechen
                  </Button>
                  <Button onClick={addProvider} disabled={!newEntry.provider}>
                    Hinzufügen
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {whitelist.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Server className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Keine Provider in der Whitelist.</p>
              <p className="text-sm">
                Alle Provider sind derzeit erlaubt. Fügen Sie Provider hinzu, um den Whitelist-Modus zu aktivieren.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>EU-Konform</TableHead>
                  <TableHead>Zugriff</TableHead>
                  <TableHead>EU-Only</TableHead>
                  <TableHead>Max Tokens</TableHead>
                  <TableHead>Rate Limit</TableHead>
                  <TableHead>Aktionen</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {whitelist.map((entry) => {
                  const providerInfo = getProviderInfo(entry.provider);
                  return (
                    <TableRow key={entry.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{providerInfo?.displayName || entry.provider}</p>
                          <p className="text-sm text-muted-foreground">{providerInfo?.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {providerInfo?.eu_compliant ? (
                          <Badge variant="secondary">
                            <Globe className="h-3 w-3 mr-1" />
                            EU
                          </Badge>
                        ) : (
                          <Badge variant="outline">Nicht-EU</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={entry.is_allowed}
                          onCheckedChange={(checked) => updateEntry(entry.id!, { is_allowed: checked })}
                        />
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={entry.eu_only_enforced}
                          onCheckedChange={(checked) => updateEntry(entry.id!, { eu_only_enforced: checked })}
                        />
                      </TableCell>
                      <TableCell>
                        {entry.max_tokens_limit ? (
                          <Badge variant="outline">{entry.max_tokens_limit}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {entry.rate_limit_override ? (
                          <Badge variant="outline">{entry.rate_limit_override}/min</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProvider(entry.id!)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {whitelist.length > 0 && (
            <div className="flex justify-end mt-4">
              <Button onClick={saveWhitelist} disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Speichern...' : 'Whitelist speichern'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Providers Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Verfügbare Provider</CardTitle>
          <CardDescription>
            Übersicht aller konfigurierten AI-Provider im System
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {AVAILABLE_PROVIDERS.map((provider) => (
              <div
                key={provider.name}
                className="flex items-start gap-4 p-4 border rounded-lg"
              >
                <Server className="h-8 w-8 text-muted-foreground flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{provider.displayName}</h4>
                    {provider.eu_compliant && (
                      <Badge variant="secondary" className="text-xs">
                        <Globe className="h-3 w-3 mr-1" />
                        EU-Konform
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{provider.description}</p>
                  <p className="text-xs font-mono text-muted-foreground mt-1">
                    ID: {provider.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
