import { SendHorizonal } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/shared/Button'
import { useConversation } from '@/hooks/useConversation'
import { useInsight } from '@/hooks/useInsight'

import { Content } from '../Insights/Content'
import { Error } from '../Insights/Error'

interface AIInsightCardProps {
  simulationId: string
}

export function AIInsightsCard({ simulationId }: AIInsightCardProps) {
  const { insight, isLoading, error, fetchInsight } = useInsight(simulationId)
  const [question, setQuestion] = useState('')

  const { messages, isLoading: isChatLoading, error: chatError, messagesEndRef, askQuestion, resetConversation } = useConversation({
    storageKey: `conversation-${simulationId}`,
  })

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!question.trim()) {
      return
    }

    await askQuestion(question)
    setQuestion('')
  }

  return (
    <div className="bg-card order-2 rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)] lg:order-1 lg:col-span-2">
      <div className="mb-3 flex items-center gap-1.5">
        <span>✨</span>
        <span className="text-primary text-xs font-semibold tracking-widest uppercase">
          Insight Financeiro Personalizado
        </span>
      </div>

      {isLoading && (
        <div className="space-y-3" aria-busy="true">
          <div className="h-4 w-3/4 animate-pulse rounded bg-muted/70" />
          <div className="h-4 w-full animate-pulse rounded bg-muted/70" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-muted/70" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted/70" />
        </div>
      )}
      {!isLoading && error && (
        <Error
          simulationId={simulationId}
          message={error}
          onRetry={() => {
            fetchInsight(simulationId)
          }}
        />
      )}
      {!isLoading && insight && !error && <Content insight={insight} />}

      <div className="mt-6 rounded-2xl border border-border bg-background/70 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Educador Financeiro</h3>
            <p className="text-xs text-muted-foreground">
              Faça perguntas sobre essa simulação e acompanhe a conversa.
            </p>
          </div>
          {messages.length > 0 && (
            <Button variant="ghost" onClick={resetConversation} className="text-xs">
              Limpar
            </Button>
          )}
        </div>

        <div className="max-h-80 space-y-3 overflow-y-auto rounded-2xl border border-border/70 bg-card/50 p-3">
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ainda não houve perguntas. Pergunte algo como “Como posso acelerar essa meta?”
            </p>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${message.role === 'user' ? 'ml-auto bg-primary text-primary-foreground' : 'bg-muted/70 text-foreground'}`}
              >
                <p className="font-medium">{message.role === 'user' ? 'Você' : 'Educador'}</p>
                <p className="mt-1 whitespace-pre-wrap">{message.content}</p>
              </div>
            ))
          )}

          {isChatLoading && (
            <div className="max-w-[90%] rounded-2xl bg-muted/70 px-3 py-2 text-sm text-foreground">
              O educador está respondendo...
            </div>
          )}

          {chatError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
              {chatError}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Digite sua pergunta..."
            className="flex-1 rounded-2xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            disabled={isChatLoading}
          />
          <Button type="submit" variant="primary" icon={SendHorizonal} disabled={isChatLoading || !question.trim()}>
            Enviar
          </Button>
        </form>
      </div>
    </div>
  )
}