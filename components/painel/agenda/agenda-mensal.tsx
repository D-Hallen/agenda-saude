'use client'

import {
  chaveData,
  ehFimDeSemana,
  gradeDoMes,
  mesmaData,
  nomesDiasCurto,
  resumoDia,
  type IdEspecialistaFiltro,
} from '@/lib/agenda'
import { cn } from '@/lib/utils'

type Props = {
  referencia: Date
  filtro: IdEspecialistaFiltro
  hoje: Date
  onSelecionarDia: (dia: Date) => void
}

export function AgendaMensal({ referencia, filtro, hoje, onSelecionarDia }: Props) {
  const semanas = gradeDoMes(referencia)
  const mesAtual = referencia.getMonth()

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {/* Cabeçalho de dias da semana */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/50">
        {nomesDiasCurto.map((dia) => (
          <div
            key={dia}
            className="px-2 py-2 text-center text-xs font-semibold text-muted-foreground uppercase"
          >
            <span aria-hidden="true">{dia}</span>
            <span className="sr-only">{dia}</span>
          </div>
        ))}
      </div>

      {/* Grade de dias */}
      <div className="grid grid-cols-7">
        {semanas.flat().map((dia) => {
          const foraDoMes = dia.getMonth() !== mesAtual
          const fds = ehFimDeSemana(dia)
          const ehHoje = mesmaData(dia, hoje)
          const { ocupados, vagos } = resumoDia(dia, filtro)

          return (
            <div
              key={chaveData(dia)}
              className={cn(
                'min-h-[92px] border-b border-r border-border p-1.5 last:border-r-0',
                foraDoMes ? 'bg-muted/30' : 'bg-card',
              )}
            >
              {fds ? (
                <div className="flex h-full flex-col">
                  <DiaNumero dia={dia} ehHoje={ehHoje} foraDoMes={foraDoMes} />
                  <span className="mt-auto px-1 pb-1 text-[10px] text-muted-foreground">
                    Sem atendimento
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelecionarDia(dia)}
                  aria-label={`${dia.toLocaleDateString('pt-BR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}: ${ocupados} agendados, ${vagos} vagos. Ver semana.`}
                  className="flex h-full w-full flex-col gap-1 rounded-md p-1 text-left transition-colors hover:bg-accent/60 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
                >
                  <DiaNumero dia={dia} ehHoje={ehHoje} foraDoMes={foraDoMes} />
                  <div className="mt-auto flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                      <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                      {ocupados} agend.
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
                      <span
                        className="size-1.5 rounded-full border border-muted-foreground/60"
                        aria-hidden="true"
                      />
                      {vagos} vagos
                    </span>
                  </div>
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DiaNumero({
  dia,
  ehHoje,
  foraDoMes,
}: {
  dia: Date
  ehHoje: boolean
  foraDoMes: boolean
}) {
  return (
    <span
      className={cn(
        'flex size-6 items-center justify-center rounded-full text-xs font-semibold',
        ehHoje && 'bg-primary text-primary-foreground',
        !ehHoje && foraDoMes && 'text-muted-foreground/50',
        !ehHoje && !foraDoMes && 'text-foreground',
      )}
    >
      {dia.getDate()}
    </span>
  )
}
