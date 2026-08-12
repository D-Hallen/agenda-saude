'use client'

import {
  celulaSemana,
  chaveData,
  diasUteisDaSemana,
  formatarHora,
  horarios,
  mesmaData,
  nomesDiasCurto,
  type IdEspecialistaFiltro,
} from '@/lib/agenda'
import { cn } from '@/lib/utils'

type Props = {
  referencia: Date
  filtro: IdEspecialistaFiltro
  hoje: Date
}

export function AgendaSemanal({ referencia, filtro, hoje }: Props) {
  const dias = diasUteisDaSemana(referencia)

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <div className="min-w-[720px]">
        {/* Cabeçalho de dias */}
        <div className="grid grid-cols-[64px_repeat(5,1fr)] border-b border-border bg-muted/50">
          <div className="px-2 py-3 text-center text-[11px] font-semibold text-muted-foreground">
            Hora
          </div>
          {dias.map((dia) => {
            const ehHoje = mesmaData(dia, hoje)
            return (
              <div
                key={chaveData(dia)}
                className="border-l border-border px-2 py-2 text-center"
              >
                <p className="text-[11px] font-medium text-muted-foreground uppercase">
                  {nomesDiasCurto[dia.getDay()]}
                </p>
                <p
                  className={cn(
                    'mx-auto mt-0.5 flex size-7 items-center justify-center rounded-full text-sm font-semibold',
                    ehHoje ? 'bg-primary text-primary-foreground' : 'text-foreground',
                  )}
                >
                  {dia.getDate()}
                </p>
              </div>
            )
          })}
        </div>

        {/* Linhas de horário */}
        {horarios.map((hora) => (
          <div
            key={hora}
            className="grid grid-cols-[64px_repeat(5,1fr)] border-b border-border last:border-b-0"
          >
            <div className="flex items-start justify-center border-r border-border px-2 py-2 text-xs font-medium text-muted-foreground">
              {formatarHora(hora)}
            </div>
            {dias.map((dia) => (
              <Celula key={chaveData(dia)} dia={dia} hora={hora} filtro={filtro} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function Celula({
  dia,
  hora,
  filtro,
}: {
  dia: Date
  hora: number
  filtro: IdEspecialistaFiltro
}) {
  const { ocupados, vagos } = celulaSemana(dia, hora, filtro)
  const filtroUnico = filtro !== 'todos'

  return (
    <div className="flex min-h-[60px] flex-col gap-1 border-l border-border p-1.5">
      {ocupados.map(({ especialista, agendamento }) => (
        <div
          key={especialista.id}
          className="flex items-start gap-1.5 rounded-md border border-border bg-secondary/60 px-1.5 py-1"
          title={`${agendamento.paciente} — ${especialista.nome} (${especialista.especialidade})`}
        >
          <span
            className={cn('mt-0.5 size-2 shrink-0 rounded-full', especialista.cor)}
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[11px] font-medium text-foreground">
              {agendamento.paciente}
            </span>
            <span className="block truncate text-[10px] text-muted-foreground">
              {filtroUnico ? especialista.especialidade : especialista.iniciais}
            </span>
          </span>
        </div>
      ))}

      {vagos > 0 && (
        <div
          className="flex flex-1 items-center justify-center rounded-md border border-dashed border-muted-foreground/40 px-1.5 py-1 text-[11px] text-muted-foreground"
          aria-label={
            filtroUnico ? 'Horário vago' : `${vagos} especialistas com horário vago`
          }
        >
          {filtroUnico ? 'Vago' : `${vagos} vagos`}
        </div>
      )}
    </div>
  )
}
