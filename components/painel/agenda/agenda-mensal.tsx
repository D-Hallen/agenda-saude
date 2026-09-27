'use client'

import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns'
import { Agenda, cn } from '@/lib/utils'

type Props = {
  dataReferencia: Date
  filtroEspecialista: string 
  agendas: Agenda[]
  onSelecionarDia: (dia: Date) => void
}

function getChaveDataUTC(dataIso: string | Date) {
  const data = typeof dataIso === 'string' ? new Date(dataIso) : dataIso;
  return data.toLocaleDateString('en-CA', { timeZone: 'UTC' }); 
}

export function AgendaMensal({ dataReferencia, filtroEspecialista, agendas, onSelecionarDia }: Props) {
  
  const inicioMes = startOfMonth(dataReferencia);
  const fimMes = endOfMonth(inicioMes);
  
  // 1. Mudamos weekStartsOn para 1 (Segunda) e filtramos Dom(0) e Sáb(6)
  const diasDoCalendario = eachDayOfInterval({
    start: startOfWeek(inicioMes, { weekStartsOn: 1 }), 
    end: endOfWeek(fimMes, { weekStartsOn: 1 }),
  }).filter((dia) => {
    const diaDaSemana = dia.getDay();
    return diaDaSemana !== 0 && diaDaSemana !== 6; 
  });

  const hoje = new Date();

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* 2. Cabeçalho alterado para grid-cols-5 e apenas dias úteis */}
      <div className="grid grid-cols-5 border-b border-border bg-muted/50">
        {['Seg', 'Ter', 'Qua', 'Qui', 'Sex'].map((dia) => (
          <div key={dia} className="px-2 py-2 text-center text-xs font-semibold uppercase text-muted-foreground">
            {dia}
          </div>
        ))}
      </div>

      {/* 3. Grade alterada para grid-cols-5 */}
      <div className="grid grid-cols-5">
        {diasDoCalendario.map((diaAtual) => {
          const foraDoMes = !isSameMonth(diaAtual, dataReferencia);
          const ehHoje = isSameDay(diaAtual, hoje);
          const chaveDiaCalendario = getChaveDataUTC(diaAtual); 

          const vagasDoDia = agendas.filter((a) => {
            const bateuData = getChaveDataUTC(a.data_hora) === chaveDiaCalendario;
            const bateuFiltro = filtroEspecialista === 'todos' || a.id_especialista === filtroEspecialista;
            return bateuData && bateuFiltro;
          });

          const ocupados = vagasDoDia.filter(a => a.status === 'RESERVADO').length;
          const vagos = vagasDoDia.filter(a => a.status === 'DISPONIVEL').length;
          const temAtendimento = vagasDoDia.length > 0;

          return (
            <div
              key={diaAtual.toISOString()}
              className={cn(
                'min-h-[100px] border-b border-r border-border p-1.5 last:border-r-0',
                foraDoMes ? 'bg-muted/30' : 'bg-card'
              )}
            >
              {!temAtendimento ? (
                <div className="flex h-full flex-col">
                  <span className={cn("flex size-6 items-center justify-center rounded-full text-xs font-semibold", ehHoje && "bg-primary text-primary-foreground", !ehHoje && foraDoMes ? "text-muted-foreground/40" : "text-foreground")}>
                    {diaAtual.getDate()}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelecionarDia(diaAtual)}
                  className="flex h-full w-full flex-col gap-1 rounded-md p-1 text-left transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className={cn("flex size-6 items-center justify-center rounded-full text-xs font-semibold", ehHoje && "bg-primary text-primary-foreground")}>
                    {diaAtual.getDate()}
                  </span>
                  <div className="mt-auto flex flex-col gap-1">
                    {ocupados > 0 && (
                      <span className="inline-flex w-full items-center gap-1.5 rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                        <span className="size-1.5 rounded-full bg-primary" /> {ocupados} res.
                      </span>
                    )}
                    {vagos > 0 && (
                      <span className="inline-flex w-full items-center gap-1.5 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
                        <span className="size-1.5 rounded-full border border-muted-foreground/60 bg-white" /> {vagos} vagos
                      </span>
                    )}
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