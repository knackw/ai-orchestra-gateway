'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, Loader2, Trash2, StopCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  onSend: (message: string) => void
  onClear: () => void
  onAbort?: () => void
  isLoading: boolean
  isStreaming?: boolean
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({
  onSend,
  onClear,
  onAbort,
  isLoading,
  isStreaming = false,
  disabled,
  placeholder = 'Nachricht eingeben...',
}: ChatInputProps) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
    }
  }, [input])

  const handleSend = () => {
    if (!input.trim() || isLoading || disabled) return
    onSend(input.trim())
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t bg-background p-4">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading || disabled}
            className={cn(
              'min-h-[44px] max-h-[200px] resize-none pr-12',
              'focus-visible:ring-1'
            )}
            rows={1}
          />
          {isStreaming && onAbort ? (
            <Button
              size="icon"
              variant="destructive"
              className="absolute right-2 bottom-2 h-7 w-7"
              onClick={onAbort}
              title="Generierung abbrechen"
            >
              <StopCircle className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              size="icon"
              className="absolute right-2 bottom-2 h-7 w-7"
              onClick={handleSend}
              disabled={!input.trim() || isLoading || disabled}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={onClear}
            disabled={isLoading}
            title="Verlauf loschen"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
        <span>Enter = Senden | Shift+Enter = Neue Zeile</span>
        {disabled && (
          <span className="text-destructive">
            Bitte Modell wahlen
          </span>
        )}
      </div>
    </div>
  )
}

export default ChatInput
