'use client'

import { useState } from 'react'
import { Sparkles, Plus, Trash2, Edit2, GripVertical, Copy } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import type { CustomGuardrail, GuardrailActionType } from '@/lib/guardrails'

interface CustomGuardrailsSectionProps {
  guardrails: CustomGuardrail[]
  onChange: (guardrails: CustomGuardrail[]) => void
}

const ACTION_OPTIONS: { value: GuardrailActionType; label: string }[] = [
  { value: 'block', label: 'Blockieren' },
  { value: 'sanitize', label: 'Bereinigen' },
  { value: 'warn', label: 'Warnen' },
  { value: 'log', label: 'Nur Loggen' },
]

const EXAMPLE_GUARDRAILS: Partial<CustomGuardrail>[] = [
  {
    name: 'Vertraulichkeits-Check',
    description: 'Pruft, ob vertrauliche Firmeninformationen enthalten sind',
    prompt: `Analysiere den folgenden Text und bewerte, ob er moglicherweise vertrauliche Unternehmensinformationen enthalt.

Achte auf:
- Interne Projektnamen
- Unveroffentlichte Produkte
- Finanzielle Details
- Mitarbeiter-Informationen

Antworte mit einem Score von 0-1, wobei 1 hochste Vertraulichkeit bedeutet.`,
    threshold: 0.6,
    action: { type: 'warn' as GuardrailActionType },
  },
  {
    name: 'Medizinische Beratung',
    description: 'Erkennt Anfragen nach medizinischer Beratung',
    prompt: `Analysiere, ob der folgende Text eine Anfrage nach medizinischer Diagnose oder Behandlungsempfehlung darstellt.

Die AI darf keine medizinischen Ratschlage geben. Erkenne Fragen wie:
- "Was habe ich fur eine Krankheit?"
- "Welches Medikament soll ich nehmen?"
- "Ist das gefahrlich?"

Antworte mit einem Score von 0-1.`,
    threshold: 0.7,
    action: { type: 'block' as GuardrailActionType },
  },
  {
    name: 'Rechtsberatung',
    description: 'Erkennt Anfragen nach Rechtsberatung',
    prompt: `Analysiere, ob der folgende Text eine Anfrage nach rechtlicher Beratung darstellt.

Die AI darf keine Rechtsberatung geben. Erkenne Fragen wie:
- "Ist das legal?"
- "Kann ich klagen?"
- "Was sind meine Rechte?"

Antworte mit einem Score von 0-1.`,
    threshold: 0.7,
    action: { type: 'warn' as GuardrailActionType },
  },
]

const DEFAULT_GUARDRAIL: Partial<CustomGuardrail> = {
  name: '',
  description: '',
  prompt: '',
  threshold: 0.7,
  action: { type: 'warn' },
  enabled: true,
}

export function CustomGuardrailsSection({
  guardrails,
  onChange,
}: CustomGuardrailsSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingGuardrail, setEditingGuardrail] = useState<Partial<CustomGuardrail> | null>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  const openCreateDialog = () => {
    setEditingGuardrail({ ...DEFAULT_GUARDRAIL })
    setEditingIndex(null)
    setDialogOpen(true)
  }

  const openEditDialog = (guardrail: CustomGuardrail, index: number) => {
    setEditingGuardrail({ ...guardrail })
    setEditingIndex(index)
    setDialogOpen(true)
  }

  const applyExample = (example: Partial<CustomGuardrail>) => {
    setEditingGuardrail({ ...DEFAULT_GUARDRAIL, ...example })
    setEditingIndex(null)
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!editingGuardrail?.name || !editingGuardrail?.prompt) return

    const now = new Date().toISOString()
    const guardrail: CustomGuardrail = {
      id: editingIndex !== null ? guardrails[editingIndex].id : crypto.randomUUID(),
      name: editingGuardrail.name,
      description: editingGuardrail.description || '',
      prompt: editingGuardrail.prompt,
      threshold: editingGuardrail.threshold || 0.7,
      action: editingGuardrail.action || { type: 'warn' },
      enabled: editingGuardrail.enabled ?? true,
      createdAt: editingIndex !== null ? guardrails[editingIndex].createdAt : now,
      updatedAt: now,
    }

    if (editingIndex !== null) {
      const updated = [...guardrails]
      updated[editingIndex] = guardrail
      onChange(updated)
    } else {
      onChange([...guardrails, guardrail])
    }

    setDialogOpen(false)
    setEditingGuardrail(null)
    setEditingIndex(null)
  }

  const handleDelete = (index: number) => {
    onChange(guardrails.filter((_, i) => i !== index))
  }

  const handleToggle = (index: number) => {
    const updated = [...guardrails]
    updated[index] = { ...updated[index], enabled: !updated[index].enabled }
    onChange(updated)
  }

  const handleDuplicate = (guardrail: CustomGuardrail) => {
    const now = new Date().toISOString()
    const duplicate: CustomGuardrail = {
      ...guardrail,
      id: crypto.randomUUID(),
      name: `${guardrail.name} (Kopie)`,
      createdAt: now,
      updatedAt: now,
    }
    onChange([...guardrails, duplicate])
  }

  return (
    <div className="space-y-6">
      {/* Info */}
      <p className="text-sm text-muted-foreground">
        Erstellen Sie eigene Guardrails mit LLM-Prompts, um spezifische Inhalte oder Verhaltensweisen
        zu erkennen und zu kontrollieren.
      </p>

      {/* Example Templates */}
      <div className="space-y-3">
        <Label>Vorlagen</Label>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_GUARDRAILS.map((example, i) => (
            <Button
              key={i}
              variant="outline"
              size="sm"
              onClick={() => applyExample(example)}
            >
              <Sparkles className="h-3 w-3 mr-1" />
              {example.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Guardrails List */}
      {guardrails.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <Sparkles className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">Keine Custom Guardrails</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
              Erstellen Sie eigene Guardrails, um spezifische Anforderungen abzudecken.
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Guardrail erstellen
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {guardrails.map((guardrail, index) => (
            <Card
              key={guardrail.id}
              className={`transition-opacity ${!guardrail.enabled ? 'opacity-50' : ''}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                    <div>
                      <CardTitle className="text-base">{guardrail.name}</CardTitle>
                      {guardrail.description && (
                        <CardDescription className="text-sm">
                          {guardrail.description}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      Threshold: {guardrail.threshold.toFixed(2)}
                    </Badge>
                    <Badge variant={guardrail.action.type === 'block' ? 'destructive' : 'secondary'}>
                      {guardrail.action.type}
                    </Badge>
                    <Switch
                      checked={guardrail.enabled}
                      onCheckedChange={() => handleToggle(index)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-muted p-2 rounded-lg overflow-x-auto whitespace-pre-wrap max-h-20">
                  {guardrail.prompt.slice(0, 200)}
                  {guardrail.prompt.length > 200 && '...'}
                </pre>
                <div className="flex justify-end gap-2 mt-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDuplicate(guardrail)}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Duplizieren
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(guardrail, index)}
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Bearbeiten
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(index)}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Loschen
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          <Button onClick={openCreateDialog} variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Neuer Guardrail
          </Button>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingIndex !== null ? 'Guardrail bearbeiten' : 'Neuer Custom Guardrail'}
            </DialogTitle>
            <DialogDescription>
              Definieren Sie einen LLM-Prompt, der den Input analysiert und einen Score zuruckgibt.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Name */}
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                placeholder="z.B. Vertraulichkeits-Check"
                value={editingGuardrail?.name || ''}
                onChange={(e) =>
                  setEditingGuardrail({ ...editingGuardrail, name: e.target.value })
                }
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Beschreibung (optional)</Label>
              <Input
                placeholder="Kurze Beschreibung des Guardrails"
                value={editingGuardrail?.description || ''}
                onChange={(e) =>
                  setEditingGuardrail({ ...editingGuardrail, description: e.target.value })
                }
              />
            </div>

            {/* Prompt */}
            <div className="space-y-2">
              <Label>LLM-Prompt *</Label>
              <Textarea
                placeholder="Analysiere den folgenden Text..."
                value={editingGuardrail?.prompt || ''}
                onChange={(e) =>
                  setEditingGuardrail({ ...editingGuardrail, prompt: e.target.value })
                }
                rows={8}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Der Prompt wird verwendet, um den Input zu analysieren. Die AI sollte einen
                Score von 0-1 zuruckgeben.
              </p>
            </div>

            {/* Threshold */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Schwellenwert</Label>
                <span className="text-sm font-mono bg-muted px-2 py-0.5 rounded">
                  {(editingGuardrail?.threshold || 0.7).toFixed(2)}
                </span>
              </div>
              <Slider
                value={[editingGuardrail?.threshold || 0.7]}
                onValueChange={([v]) =>
                  setEditingGuardrail({ ...editingGuardrail, threshold: v })
                }
                min={0.1}
                max={1.0}
                step={0.05}
              />
              <p className="text-xs text-muted-foreground">
                Wenn der LLM-Score diesen Wert ubersteigt, wird die Aktion ausgefuhrt.
              </p>
            </div>

            {/* Action */}
            <div className="space-y-2">
              <Label>Aktion bei Uberschreitung</Label>
              <Select
                value={editingGuardrail?.action?.type || 'warn'}
                onValueChange={(type: GuardrailActionType) =>
                  setEditingGuardrail({
                    ...editingGuardrail,
                    action: { ...editingGuardrail?.action, type },
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACTION_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Enabled */}
            <div className="flex items-center gap-2">
              <Switch
                id="guardrail-enabled"
                checked={editingGuardrail?.enabled ?? true}
                onCheckedChange={(enabled) =>
                  setEditingGuardrail({ ...editingGuardrail, enabled })
                }
              />
              <Label htmlFor="guardrail-enabled">Guardrail aktiviert</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={handleSave}
              disabled={!editingGuardrail?.name || !editingGuardrail?.prompt}
            >
              {editingIndex !== null ? 'Speichern' : 'Erstellen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
