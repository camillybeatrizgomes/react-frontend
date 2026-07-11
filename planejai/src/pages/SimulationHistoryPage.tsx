import { CalendarClock, Eye, Goal, PiggyBank, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/shared/Button'
import { PageHero } from '@/components/shared/PageHero'
import type { SimulationRecord } from '@/data/simulation'
import { useSimulationStorage } from '@/hooks/useSimulationStorage'
import { parseCurrency } from '@/utils/currency'
import { calcMonthlySavings } from '@/utils/simulation'

function formatCurrency(value: number | string) {
  const numericValue = typeof value === 'number' ? value : parseCurrency(value)

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(numericValue)
}

export function SimulationHistoryPage() {
  const navigate = useNavigate()
  const { getAllFormData, deleteSimulation } = useSimulationStorage()
  const [simulations, setSimulations] = useState<SimulationRecord[]>(() =>
    getAllFormData(),
  )

  const handleDelete = (id: string) => {
    if (!window.confirm('Deseja excluir esta simulação do histórico?')) {
      return
    }

    deleteSimulation(id)
    setSimulations((current) => current.filter((item) => item.id !== id))
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <PageHero
        title="Histórico de simulações"
        subtitle="Revise suas metas anteriores, acompanhe os cenários salvos e retome onde parou."
      />

      {simulations.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card/70 p-8 text-center shadow-sm">
          <p className="mb-2 text-lg font-semibold text-foreground">
            Ainda não há simulações salvas.
          </p>
          <p className="text-sm text-muted-foreground">
            Crie uma nova simulação para ver seu histórico aqui.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {simulations.map((simulation) => {
            const monthlySavings = calcMonthlySavings(simulation)

            return (
              <article
                key={simulation.id}
                className="flex h-full flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.12)]"
              >
                <div>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                        Simulação
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-foreground">
                        {simulation.goalName}
                      </h2>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                      {simulation.goalDeadline} meses
                    </span>
                  </div>

                  <div className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2">
                        <Goal size={16} />
                        Meta
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatCurrency(simulation.goalAmount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2">
                        <PiggyBank size={16} />
                        Economia mensal
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatCurrency(monthlySavings)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2">
                        <CalendarClock size={16} />
                        Prazo
                      </span>
                      <span className="font-semibold text-foreground">
                        {simulation.goalDeadline} meses
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                  <Button
                    variant="primary"
                    icon={Eye}
                    onClick={() => navigate(`/resultado/${simulation.id}`)}
                  >
                    Ver detalhes
                  </Button>
                  <Button
                    variant="ghost"
                    icon={Trash2}
                    className="border border-border"
                    onClick={() => handleDelete(simulation.id)}
                  >
                    Excluir
                  </Button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
