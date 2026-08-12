'use client'

import * as React from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

import {
  adicionarDias,
  adicionarMeses,
  especialistas,
  inicioSemana,
  type IdEspecialistaFiltro,
} from '@/lib/agenda'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { AgendaMensal } from '@/components/painel/agenda/agenda-mensal'
import { AgendaSemanal } from '@/components/painel/agenda/agenda-semanal'

type Visao = 'mensal' | 'semanal'

export function AgendaCalendario() {
  // Data fixa de referência do "hoje" para consistência da demonstração.
  const hoje = React.useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const [visao, setVisao] = React.useState<Visao>('mensal')
  const [referencia, setReferencia] = React.useState<Date>(hoje)
  const [filtro, setFiltro] = React.useState<IdEspecialistaFiltro>('todos')

  function navegar(direcao: 1 | -1) {
    setReferencia((atual) =>
      visao === 'mensal' ? adicionarMeses(atual, direcao) : adicionarDias(atual, direcao * 7),
    )
  }

  function selecionarDia(dia: Date) {
    setReferencia(dia)
    setVisao('semanal')
  }

  const titulo = React.useMemo(() => {
    if (visao === 'mensal') {
      const texto = referencia.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      return texto.charAt(0).toUpperCase() + texto.slice(1)
    }
    const inicio = inicioSemana(referencia)
    const fim = adicionarDias(inicio, 4)
    const mesmoMes = inicio.getMonth() === fim.getMonth()
    const inicioTexto = inicio.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: mesmoMes ? undefined : 'short',
    })
    const fimTexto = fim.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    return `${inicioTexto} – ${fimTexto}`
  }, [visao, referencia])

  return (
    <div className="flex flex-col gap-4">
      {/* Barra de controles */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-end lg:justify-between">
        {/* Navegação de período */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={visao === 'mensal' ? 'Mês anterior' : 'Semana anterior'}
              onClick={() => navegar(-1)}
            >
              <ChevronLeft className="size-5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={visao === 'mensal' ? 'Próximo mês' : 'Próxima semana'}
              onClick={() => navegar(1)}
            >
              <ChevronRight className="size-5" />
            </Button>
          </div>
          <Button type="button" variant="outline" onClick={() => setReferencia(hoje)}>
            Hoje
          </Button>
          <h2 className="ml-1 text-base font-semibold text-foreground capitalize">{titulo}</h2>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          {/* Filtro por especialista */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filtro-especialista">Especialista</Label>
            <Select
              id="filtro-especialista"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="sm:w-60"
            >
              <option value="todos">Todos os especialistas</option>
              {especialistas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nome} — {e.especialidade}
                </option>
              ))}
            </Select>
          </div>

          {/* Alternância de visão */}
          <div
            role="group"
            aria-label="Modo de visualização"
            className="flex rounded-lg border border-border p-0.5"
          >
            {(['mensal', 'semanal'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVisao(v)}
                aria-pressed={visao === v}
                className={cn(
                  'rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none',
                  visao === v
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />
          Horário agendado
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="size-2.5 rounded-full border border-dashed border-muted-foreground/60"
            aria-hidden="true"
          />
          Horário vago
        </span>
        {filtro === 'todos' && (
          <span className="ml-auto hidden items-center gap-3 sm:flex">
            {especialistas.map((e) => (
              <span key={e.id} className="inline-flex items-center gap-1.5">
                <span className={cn('size-2.5 rounded-full', e.cor)} aria-hidden="true" />
                {e.iniciais}
              </span>
            ))}
          </span>
        )}
      </div>

      {/* Calendário */}
      {visao === 'mensal' ? (
        <AgendaMensal
          referencia={referencia}
          filtro={filtro}
          hoje={hoje}
          onSelecionarDia={selecionarDia}
        />
      ) : (
        <AgendaSemanal referencia={referencia} filtro={filtro} hoje={hoje} />
      )}

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarDays className="size-4" aria-hidden="true" />
        Na visão mensal, clique em um dia para abrir a agenda detalhada da semana.
      </p>
    </div>
  )
}
