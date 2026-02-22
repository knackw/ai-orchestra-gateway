'use client'

import { useState, useCallback } from 'react'
import { Check, Copy, Code, Terminal, Workflow, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import {
  CodeLanguage,
  CODE_TEMPLATES,
  DirectApiConfig,
  ProxyApiConfig,
  generateDirectCode,
  generateProxyCode,
  getLanguageMode,
} from '@/lib/code-templates'

// Language icons mapping
const languageIcons: Record<string, React.ReactNode> = {
  python: <Code className="h-3.5 w-3.5" />,
  typescript: <Code className="h-3.5 w-3.5" />,
  curl: <Terminal className="h-3.5 w-3.5" />,
  php: <Code className="h-3.5 w-3.5" />,
  n8n: <Workflow className="h-3.5 w-3.5" />,
  make: <Zap className="h-3.5 w-3.5" />,
}

interface CodeExamplesProps {
  mode: 'direct' | 'proxy'
  config: DirectApiConfig | ProxyApiConfig
  className?: string
  availableLanguages?: CodeLanguage[]
  defaultLanguage?: CodeLanguage
  showTitle?: boolean
  title?: string
}

export function CodeExamples({
  mode,
  config,
  className,
  availableLanguages = ['python', 'typescript', 'curl', 'php', 'n8n', 'make'],
  defaultLanguage = 'python',
  showTitle = true,
  title = 'Code-Beispiele',
}: CodeExamplesProps) {
  const [activeLanguage, setActiveLanguage] = useState<CodeLanguage>(defaultLanguage)
  const [copied, setCopied] = useState(false)

  const filteredTemplates = CODE_TEMPLATES.filter((t) =>
    availableLanguages.includes(t.language)
  )

  const generateCode = useCallback(
    (language: CodeLanguage) => {
      if (mode === 'direct') {
        return generateDirectCode(language, config as DirectApiConfig)
      }
      return generateProxyCode(language, config as ProxyApiConfig)
    },
    [mode, config]
  )

  const currentCode = generateCode(activeLanguage)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }, [currentCode])

  return (
    <div className={cn('space-y-3', className)}>
      {showTitle && (
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
      )}

      <Tabs
        value={activeLanguage}
        onValueChange={(v) => setActiveLanguage(v as CodeLanguage)}
        className="w-full"
      >
        <div className="flex items-center justify-between gap-2">
          <TabsList className="h-8 p-0.5 bg-muted/50">
            {filteredTemplates.map((template) => (
              <TabsTrigger
                key={template.language}
                value={template.language}
                className="h-7 px-2 text-xs gap-1 data-[state=active]:bg-background"
              >
                {languageIcons[template.language]}
                <span className="hidden sm:inline">{template.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 mr-1 text-green-500" />
                Kopiert
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 mr-1" />
                Kopieren
              </>
            )}
          </Button>
        </div>

        {filteredTemplates.map((template) => (
          <TabsContent
            key={template.language}
            value={template.language}
            className="mt-2"
          >
            <div className="relative">
              <pre
                className={cn(
                  'p-3 rounded-md text-xs overflow-x-auto',
                  'bg-slate-950 text-slate-50 dark:bg-slate-900',
                  'border border-slate-800',
                  'max-h-[400px] overflow-y-auto'
                )}
              >
                <code className={`language-${getLanguageMode(template.language)}`}>
                  {generateCode(template.language)}
                </code>
              </pre>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

// Compact version for sidebars
interface CodeExamplesCompactProps {
  mode: 'direct' | 'proxy'
  config: DirectApiConfig | ProxyApiConfig
  className?: string
}

export function CodeExamplesCompact({
  mode,
  config,
  className,
}: CodeExamplesCompactProps) {
  const [activeLanguage, setActiveLanguage] = useState<CodeLanguage>('python')
  const [copied, setCopied] = useState(false)

  const languages: CodeLanguage[] = ['python', 'typescript', 'curl']

  const generateCode = useCallback(
    (language: CodeLanguage) => {
      if (mode === 'direct') {
        return generateDirectCode(language, config as DirectApiConfig)
      }
      return generateProxyCode(language, config as ProxyApiConfig)
    },
    [mode, config]
  )

  const currentCode = generateCode(activeLanguage)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }, [currentCode])

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => setActiveLanguage(lang)}
              className={cn(
                'px-2 py-1 text-xs rounded transition-colors',
                activeLanguage === lang
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground'
              )}
            >
              {CODE_TEMPLATES.find((t) => t.language === lang)?.label}
            </button>
          ))}
        </div>
        <button
          onClick={handleCopy}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>

      <pre
        className={cn(
          'p-2 rounded text-xs overflow-x-auto',
          'bg-slate-950 text-slate-50 dark:bg-slate-900',
          'border border-slate-800',
          'max-h-[200px] overflow-y-auto'
        )}
      >
        <code>{currentCode}</code>
      </pre>
    </div>
  )
}

export default CodeExamples
