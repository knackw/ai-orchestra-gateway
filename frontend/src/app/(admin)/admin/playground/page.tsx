'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { generatePlayground, getPlaygroundProviders } from '@/lib/actions/admin/playground'
import {
  PlaygroundProvider,
  PlaygroundResponse,
  PlaygroundAPIError,
  PlaygroundErrorCode,
} from '@/lib/playground-types'
import { streamPlayground, SSEErrorEvent } from '@/lib/playground-streaming'
import { Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ChatWindow } from '@/components/admin/playground/ChatWindow'
import { ChatInput } from '@/components/admin/playground/ChatInput'
import { ConfigPanel } from '@/components/admin/playground/ConfigPanel'
import { Message } from '@/components/admin/playground/ChatMessage'

export default function PlaygroundPage() {
  const [providers, setProviders] = useState<PlaygroundProvider[]>([])
  const [selectedProvider, setSelectedProvider] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [temperature, setTemperature] = useState(0.7)
  const [maxTokens, setMaxTokens] = useState(1000)
  const [topP, setTopP] = useState(0.9)
  const [systemPrompt, setSystemPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [lastResponse, setLastResponse] = useState<PlaygroundResponse | null>(null)
  const [streamingEnabled, setStreamingEnabled] = useState(true) // P0 Fix: Enable streaming by default
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    loadProviders()
  }, [])

  const loadProviders = async () => {
    try {
      // P0 Fix: Use backend API instead of direct DB query
      // This ensures model catalog is always in sync with backend
      const data = await getPlaygroundProviders()
      setProviders(data.filter((p) => p.is_active))
    } catch (error) {
      toast.error('Fehler beim Laden der Provider')
      console.error(error)
    }
  }

  const handleProviderChange = (value: string) => {
    setSelectedProvider(value)
    setSelectedModel('')
  }

  // Handle SSE error events
  const handleStreamError = useCallback((error: SSEErrorEvent, userMessageId: string) => {
    switch (error.error_code) {
      case PlaygroundErrorCode.RATE_LIMITED:
        toast.error('Rate-Limit erreicht', {
          description: 'Bitte warten Sie einen Moment und versuchen Sie es erneut.',
          duration: 5000,
        })
        break
      case PlaygroundErrorCode.CIRCUIT_OPEN:
        toast.error('Provider temporär nicht verfügbar', {
          description: 'Der Circuit Breaker ist aktiv. Versuchen Sie einen anderen Provider.',
          duration: 5000,
        })
        break
      case PlaygroundErrorCode.TIMEOUT:
        toast.error('Zeitüberschreitung', {
          description: 'Die Anfrage hat zu lange gedauert. Versuchen Sie es mit weniger Tokens.',
          duration: 5000,
        })
        break
      case PlaygroundErrorCode.INVALID_PROVIDER:
      case PlaygroundErrorCode.INVALID_MODEL:
        toast.error('Ungültige Konfiguration', {
          description: error.message,
          duration: 5000,
        })
        break
      case PlaygroundErrorCode.INSUFFICIENT_CREDITS:
        toast.error('Unzureichendes Guthaben', {
          description: 'Bitte laden Sie Ihr Guthaben auf.',
          duration: 5000,
        })
        break
      default:
        toast.error('Generierungsfehler', {
          description: error.message || 'Ein unbekannter Fehler ist aufgetreten.',
          duration: 5000,
        })
    }
    // Remove the user message on error
    setMessages((prev) => prev.filter((m) => m.id !== userMessageId))
  }, [])

  const handleSendMessage = useCallback(async (content: string) => {
    if (!selectedProvider || !selectedModel) {
      toast.error('Bitte wahlen Sie einen Provider und ein Modell')
      return
    }

    // Add user message
    const userMessageId = `user-${Date.now()}`
    const userMessage: Message = {
      id: userMessageId,
      role: 'user',
      content,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setLoading(true)

    const request = {
      provider: selectedProvider,
      model: selectedModel,
      prompt: content,
      system_prompt: systemPrompt || undefined,
      temperature,
      max_tokens: maxTokens,
      top_p: topP,
    }

    // P0 Fix: Use streaming mode when enabled
    if (streamingEnabled) {
      // Add placeholder assistant message for streaming
      const assistantMessageId = `assistant-${Date.now()}`
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        isStreaming: true,
      }
      setMessages((prev) => [...prev, assistantMessage])

      // Create abort controller for this request
      abortControllerRef.current = new AbortController()

      await streamPlayground(
        request,
        {
          onChunk: (chunk) => {
            // Append chunk to assistant message
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMessageId
                  ? { ...m, content: m.content + chunk }
                  : m
              )
            )
          },
          onDone: (metadata) => {
            // Update assistant message with final metadata
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMessageId
                  ? {
                      ...m,
                      isStreaming: false,
                      tokens: {
                        input: metadata.tokens_used.input,
                        output: metadata.tokens_used.output,
                      },
                      model: metadata.model,
                      provider: metadata.provider,
                      duration_ms: metadata.duration_ms,
                      cost: metadata.cost.total_cost,
                    }
                  : m
              )
            )
            // Build response for lastResponse state
            setLastResponse({
              response: '', // Will be in messages
              tokens_used: metadata.tokens_used,
              model: metadata.model,
              provider: metadata.provider,
              duration_ms: metadata.duration_ms,
              cost: metadata.cost,
              pii_detected: metadata.pii_detected,
              eu_compliant: metadata.eu_compliant,
            })
            setLoading(false)
          },
          onError: (error) => {
            // Remove streaming message on error
            setMessages((prev) => prev.filter((m) => m.id !== assistantMessageId))
            handleStreamError(error, userMessageId)
            setLoading(false)
          },
        },
        abortControllerRef.current.signal
      )
    } else {
      // Non-streaming mode (original implementation)
      try {
        const result = await generatePlayground(request)

        // Add assistant message
        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: result.response,
          timestamp: new Date(),
          tokens: {
            input: result.tokens_used.input,
            output: result.tokens_used.output,
          },
          model: result.model,
          provider: result.provider,
          duration_ms: result.duration_ms,
          cost: result.cost.total_cost,
        }
        setMessages((prev) => [...prev, assistantMessage])
        setLastResponse(result)
      } catch (error) {
        // Specific error code handling
        if (error instanceof PlaygroundAPIError) {
          handleStreamError(
            {
              type: 'error',
              error_code: error.errorCode,
              message: error.message,
            },
            userMessageId
          )
        } else {
          toast.error('Fehler beim Generieren der Antwort')
          setMessages((prev) => prev.filter((m) => m.id !== userMessageId))
        }
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
  }, [selectedProvider, selectedModel, systemPrompt, temperature, maxTokens, topP, streamingEnabled, handleStreamError])

  const handleClearChat = () => {
    // Abort any ongoing stream
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setMessages([])
    setLastResponse(null)
    setLoading(false)
  }

  const handleAbortStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      // Remove the streaming message
      setMessages((prev) => prev.filter((m) => !m.isStreaming))
      setLoading(false)
      toast.info('Generierung abgebrochen')
    }
  }, [])

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col">
      <AdminPageHeader
        title="AI Playground"
        description="Testen Sie verschiedene AI-Modelle mit Chat-Interface"
        helpPage="playground"
        icon={<Sparkles className="h-6 w-6" />}
      />

      <div className="flex-1 grid gap-4 lg:grid-cols-[1fr_380px] mt-4 min-h-0">
        {/* Chat Area */}
        <Card className="flex flex-col min-h-0 overflow-hidden">
          <ChatWindow
            messages={messages}
            isLoading={loading}
            className="flex-1 min-h-0"
            modelName={selectedModel || undefined}
            providerName={selectedProvider || undefined}
          />
          <ChatInput
            onSend={handleSendMessage}
            onClear={handleClearChat}
            onAbort={handleAbortStream}
            isLoading={loading}
            isStreaming={messages.some((m) => m.isStreaming)}
            disabled={!selectedProvider || !selectedModel}
          />
        </Card>

        {/* Config Panel */}
        <div className="min-h-0 overflow-auto">
          <ConfigPanel
            providers={providers}
            selectedProvider={selectedProvider}
            selectedModel={selectedModel}
            temperature={temperature}
            maxTokens={maxTokens}
            topP={topP}
            systemPrompt={systemPrompt}
            streamingEnabled={streamingEnabled}
            onProviderChange={handleProviderChange}
            onModelChange={setSelectedModel}
            onTemperatureChange={setTemperature}
            onMaxTokensChange={setMaxTokens}
            onTopPChange={setTopP}
            onSystemPromptChange={setSystemPrompt}
            onStreamingChange={setStreamingEnabled}
            lastResponse={lastResponse}
          />
        </div>
      </div>
    </div>
  )
}
