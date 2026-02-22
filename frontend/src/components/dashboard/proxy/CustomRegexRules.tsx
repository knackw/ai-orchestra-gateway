'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Code2 } from 'lucide-react'
import { CustomRegexRule } from '@/lib/actions/dashboard/proxy-config'

interface CustomRegexRulesProps {
  rules: CustomRegexRule[]
  onAdd: (rule: Omit<CustomRegexRule, 'id' | 'createdAt'>) => void
  onUpdate: (ruleId: string, updates: Partial<Omit<CustomRegexRule, 'id' | 'createdAt'>>) => void
  onDelete: (ruleId: string) => void
  disabled?: boolean
}

const EXAMPLE_RULES = [
  { name: 'Steuernummer', pattern: 'DE\\d{9}', replacement: '[STEUER_ID]' },
  { name: 'Kundennummer', pattern: 'KD-\\d{6}', replacement: '[KUNDEN_NR]' },
  { name: 'Versicherungsnr.', pattern: 'VS-[A-Z]{2}\\d{8}', replacement: '[VS_NR]' },
  { name: 'Sozialversicherung', pattern: '\\d{2}\\s?\\d{6}\\s?[A-Z]\\s?\\d{3}', replacement: '[SV_NR]' },
]

export function CustomRegexRules({
  rules,
  onAdd,
  onUpdate,
  onDelete,
  disabled,
}: CustomRegexRulesProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRule, setEditingRule] = useState<CustomRegexRule | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    pattern: '',
    replacement: '',
  })
  const [patternError, setPatternError] = useState('')

  const validatePattern = (pattern: string): boolean => {
    try {
      new RegExp(pattern)
      setPatternError('')
      return true
    } catch {
      setPatternError('Ungultiges Regex-Muster')
      return false
    }
  }

  const handleOpenDialog = (rule?: CustomRegexRule) => {
    if (rule) {
      setEditingRule(rule)
      setFormData({
        name: rule.name,
        pattern: rule.pattern,
        replacement: rule.replacement,
      })
    } else {
      setEditingRule(null)
      setFormData({ name: '', pattern: '', replacement: '' })
    }
    setPatternError('')
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!formData.name || !formData.pattern || !formData.replacement) return
    if (!validatePattern(formData.pattern)) return

    if (editingRule) {
      onUpdate(editingRule.id, formData)
    } else {
      onAdd({ ...formData, enabled: true })
    }

    setDialogOpen(false)
    setEditingRule(null)
    setFormData({ name: '', pattern: '', replacement: '' })
  }

  const handleUseExample = (example: typeof EXAMPLE_RULES[0]) => {
    setFormData(example)
    validatePattern(example.pattern)
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-blue-500" />
            <CardTitle className="text-base">Eigene Regex-Regeln</CardTitle>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenDialog()}
                disabled={disabled}
              >
                <Plus className="h-4 w-4 mr-1" />
                Regel
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingRule ? 'Regel bearbeiten' : 'Neue Regel erstellen'}
                </DialogTitle>
                <DialogDescription>
                  Erstellen Sie eigene Regex-Muster fur branchenspezifische Daten.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    placeholder="z.B. Steuernummer"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Regex-Muster</Label>
                  <Input
                    placeholder="z.B. DE\d{9}"
                    value={formData.pattern}
                    onChange={(e) => {
                      setFormData({ ...formData, pattern: e.target.value })
                      if (e.target.value) validatePattern(e.target.value)
                    }}
                    className={patternError ? 'border-red-500' : ''}
                  />
                  {patternError && (
                    <p className="text-xs text-red-500">{patternError}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Ersetzung</Label>
                  <Input
                    placeholder="z.B. [STEUER_ID]"
                    value={formData.replacement}
                    onChange={(e) =>
                      setFormData({ ...formData, replacement: e.target.value })
                    }
                  />
                </div>

                {!editingRule && (
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">
                      Beispiele
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {EXAMPLE_RULES.map((example) => (
                        <Button
                          key={example.name}
                          variant="outline"
                          size="sm"
                          className="text-xs"
                          onClick={() => handleUseExample(example)}
                        >
                          {example.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!formData.name || !formData.pattern || !formData.replacement || !!patternError}
                >
                  {editingRule ? 'Speichern' : 'Erstellen'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <CardDescription>
          Definieren Sie eigene Muster fur branchenspezifische sensible Daten
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rules.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground text-sm">
            Keine eigenen Regeln definiert.
            <br />
            <Button
              variant="link"
              size="sm"
              className="mt-2"
              onClick={() => handleOpenDialog()}
              disabled={disabled}
            >
              Erste Regel erstellen
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{rule.name}</span>
                    <code className="text-xs bg-muted px-1 py-0.5 rounded">
                      {rule.pattern}
                    </code>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Ersetzt durch: <code>{rule.replacement}</code>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={rule.enabled}
                    onCheckedChange={(checked) =>
                      onUpdate(rule.id, { enabled: checked })
                    }
                    disabled={disabled}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleOpenDialog(rule)}
                    disabled={disabled}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => onDelete(rule.id)}
                    disabled={disabled}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default CustomRegexRules
