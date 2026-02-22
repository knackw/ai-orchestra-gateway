'use client'

import { useRef, useEffect } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ChatMessage, Message } from './ChatMessage'
import { MessageSquare, Bot, Info } from 'lucide-react'

interface ChatWindowProps {
  messages: Message[]
  isLoading?: boolean
  className?: string
  modelName?: string
  providerName?: string
}

/**
 * AI Act Art. 50 Compliance Banner
 * Informs users they are interacting with an AI system
 */
function AIDisclosureBanner({ modelName, providerName }: { modelName?: string; providerName?: string }) {
  return (
    <Alert className="mx-4 mt-4 mb-2 border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
      <Bot className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
        <span className="font-medium">KI-System-Hinweis (EU AI Act Art. 50):</span>{' '}
        Sie interagieren mit einem KI-System
        {modelName && providerName && (
          <span className="text-blue-600 dark:text-blue-400"> ({providerName}/{modelName})</span>
        )}
        . Antworten werden maschinell generiert und können Fehler oder Ungenauigkeiten enthalten.
        Bitte verifizieren Sie wichtige Informationen unabhängig.
      </AlertDescription>
    </Alert>
  )
}

export function ChatWindow({ messages, isLoading, className, modelName, providerName }: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isLoading])

  if (messages.length === 0 && !isLoading) {
    return (
      <div className={className}>
        {/* AI Act Art. 50 Disclosure - Always visible */}
        <AIDisclosureBanner modelName={modelName} providerName={providerName} />
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
          <MessageSquare className="h-12 w-12 mb-4 opacity-50" />
          <p className="text-sm">Noch keine Nachrichten</p>
          <p className="text-xs mt-1">
            Wählen Sie ein Modell und starten Sie eine Konversation
          </p>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className={className}>
      {/* AI Act Art. 50 Disclosure - Always visible at top */}
      <AIDisclosureBanner modelName={modelName} providerName={providerName} />

      <div className="flex flex-col">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {isLoading && (
          <ChatMessage
            message={{
              id: 'loading',
              role: 'assistant',
              content: '',
              timestamp: new Date(),
            }}
            isLoading
          />
        )}

        <div ref={scrollRef} />
      </div>
    </ScrollArea>
  )
}

export default ChatWindow
