import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export interface ConversationMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

interface UseConversationOptions {
  storageKey: string
}

export function useConversation({ storageKey }: UseConversationOptions) {
  const [messages, setMessages] = useState<ConversationMessage[]>(() => {
    if (typeof window === 'undefined') {
      return []
    }

    try {
      const stored = window.localStorage.getItem(storageKey)
      return stored ? (JSON.parse(stored) as ConversationMessage[]) : []
    } catch {
      return []
    }
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(storageKey, JSON.stringify(messages))
    }
  }, [messages, storageKey])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const appendMessage = useCallback((message: ConversationMessage) => {
    setMessages((current) => [...current, message])
  }, [])

  const resetConversation = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  const askQuestion = useCallback(async (question: string) => {
    const trimmed = question.trim()

    if (!trimmed) {
      return
    }

    const userMessage: ConversationMessage = {
      id: `${Date.now()}-user`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    }

    appendMessage(userMessage)
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' + encodeURIComponent(String(import.meta.env.VITE_GEMINI_API_KEY || '')),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Responda como um educador financeiro. Pergunta do usuário: ${trimmed}. Responda em português, de forma clara e objetiva, em no máximo 180 palavras.`
              }]
            }]
          })
        })

      if (!response.ok) {
        throw new Error('Não foi possível obter a resposta da IA.')
      }

      const data = await response.json()
      const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Não consegui gerar uma resposta neste momento.'

      appendMessage({
        id: `${Date.now()}-assistant`,
        role: 'assistant',
        content: answer,
        createdAt: new Date().toISOString(),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado ao conversar com a IA.')
    } finally {
      setIsLoading(false)
    }
  }, [appendMessage])

  return useMemo(() => ({
    messages,
    isLoading,
    error,
    messagesEndRef,
    askQuestion,
    resetConversation,
  }), [messages, isLoading, error, messagesEndRef, askQuestion, resetConversation])
}
