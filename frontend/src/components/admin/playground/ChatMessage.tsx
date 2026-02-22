'use client'

import { cn } from '@/lib/utils'
import { User, Bot, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  tokens?: {
    input?: number
    output?: number
  }
  model?: string
  provider?: string
  duration_ms?: number
  cost?: number
  isStreaming?: boolean
}

interface ChatMessageProps {
  message: Message
  isLoading?: boolean
}

export function ChatMessage({ message, isLoading }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const isSystem = message.role === 'system'

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <div className="px-3 py-1 bg-muted/50 text-muted-foreground text-xs rounded-full">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex gap-3 p-4',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground'
        )}
      >
        {isUser ? (
          <User className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </div>

      {/* Content */}
      <div
        className={cn(
          'flex flex-col max-w-[80%]',
          isUser ? 'items-end' : 'items-start'
        )}
      >
        {/* Message bubble */}
        <div
          className={cn(
            'rounded-2xl px-4 py-2',
            isUser
              ? 'bg-primary text-primary-foreground rounded-br-sm'
              : 'bg-muted text-foreground rounded-bl-sm'
          )}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generiert...</span>
            </div>
          ) : (
            <div className="whitespace-pre-wrap text-sm">
              {message.content}
              {/* Streaming cursor indicator */}
              {message.isStreaming && (
                <span className="inline-block w-2 h-4 ml-0.5 bg-current animate-pulse" />
              )}
            </div>
          )}
        </div>

        {/* Meta info */}
        <div
          className={cn(
            'flex items-center gap-2 mt-1 text-xs text-muted-foreground',
            isUser ? 'flex-row-reverse' : 'flex-row'
          )}
        >
          <span>
            {format(message.timestamp, 'HH:mm', { locale: de })}
          </span>

          {/* AI Act Art. 50 - AI Generated Indicator */}
          {!isUser && (
            <>
              <span className="text-muted-foreground/50">|</span>
              <span className="text-blue-600 dark:text-blue-400 font-medium" title="KI-generierter Inhalt gemäß EU AI Act Art. 50">
                KI-generiert
              </span>
            </>
          )}

          {!isUser && message.tokens && (
            <>
              <span className="text-muted-foreground/50">|</span>
              <span>
                {message.tokens.output?.toLocaleString()} Tokens
              </span>
            </>
          )}

          {!isUser && message.duration_ms && (
            <>
              <span className="text-muted-foreground/50">|</span>
              <span>{(message.duration_ms / 1000).toFixed(2)}s</span>
            </>
          )}

          {!isUser && message.cost && (
            <>
              <span className="text-muted-foreground/50">|</span>
              <span>{message.cost.toFixed(4)}</span>
            </>
          )}

          {!isUser && message.model && (
            <>
              <span className="text-muted-foreground/50">|</span>
              <span className="font-medium">{message.model}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ChatMessage
