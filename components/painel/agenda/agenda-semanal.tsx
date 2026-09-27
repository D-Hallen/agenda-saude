'use client'

import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Agenda, cn } from '@/lib/utils'


type Props = {
  dataReferencia: Date // Qualquer dia da semana que se deseja visualizar
  filtroEspecialista: string
  agendas: Agenda[]
  onSelecionarHorario: (idAgenda: string) => void // Diferente do mensal, aqui já clica na vaga
}

function getChaveDataUTC(dataIso: string | Date) {
  const data = typeof dataIso === 'string' ? new Date(dataIso) : dataIso;
  return data.toLocaleDateString('en-CA', { timeZone: 'UTC' });
}

function extrairHoraUTC(dataIso: string | Date) {
  return new Date(dataIso).toLocaleTimeString('pt-BR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' });
}

export function AgendaSemanal({ dataReferencia, filtroEspecialista, agendas, onSelecionarHorario }: Props) {
  // Pega todos os dias da semana atual (Dom a Sáb)
  const diasDaSemana = eachDayOfInterval({
    start: startOfWeek(dataReferencia, { weekStartsOn: 1 }),
    end: endOfWeek(dataReferencia, { weekStartsOn: 1 }),
  }).filter((dia) => {
    const diaDaSemana = dia.getDay();
    return diaDaSemana !== 0 && diaDaSemana !== 6; 
  });

  const hoje = new Date();

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm flex flex-col">
      {/* Cabeçalho da Semana */}
      <div className="grid grid-cols-5 border-b border-border bg-muted/30">
        {diasDaSemana.map((dia) => {
          const ehHoje = isSameDay(dia, hoje);
          return (
            <div key={dia.toISOString()} className={cn("flex flex-col items-center justify-center border-r border-border py-3 last:border-r-0", ehHoje && "bg-primary/5")}>
              <span className="text-xs font-medium uppercase text-muted-foreground">
                {format(dia, 'E', { locale: ptBR })} {/* Ex: Seg */}
              </span>
              <span className={cn("mt-1 flex size-7 items-center justify-center rounded-full text-sm font-semibold", ehHoje ? "bg-primary text-primary-foreground" : "text-foreground")}>
                {format(dia, 'd')} {/* Ex: 16 */}
              </span>
            </div>
          )
        })}
      </div>

      {/* Colunas de Horários */}
      <div className="grid grid-cols-5 flex-1">
        {diasDaSemana.map((dia) => {
          const chaveDia = getChaveDataUTC(dia);
          
          // Filtra vagas deste dia específico
          const vagasDoDia = agendas
            .filter(a => getChaveDataUTC(a.data_hora) === chaveDia && (filtroEspecialista === 'todos' || a.id_especialista === filtroEspecialista))
            .sort((a, b) => new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime()); // Ordena cronologicamente

          return (
            <div key={chaveDia} className="flex min-h-[300px] flex-col gap-2 border-r border-border p-2 last:border-r-0 bg-card">
              {vagasDoDia.length === 0 ? (
                <span className="text-center text-xs text-muted-foreground/60 mt-4">Livre</span>
              ) : (
                vagasDoDia.map((vaga) => {
                  const isDisponivel = vaga.status === 'DISPONIVEL';
                  
                  return (
                    <button
                      key={vaga.id_agenda}
                      disabled={!isDisponivel}
                      onClick={() => isDisponivel && onSelecionarHorario(vaga.id_agenda)}
                      className={cn(
                        "flex w-full items-center justify-center rounded border px-2 py-1.5 text-xs font-medium transition-colors",
                        isDisponivel 
                          ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                          : "cursor-not-allowed border-muted bg-muted text-muted-foreground line-through opacity-60"
                      )}
                    >
                      {vaga.especialista.usuario.nome} - {extrairHoraUTC(vaga.data_hora)}
                    </button>
                  )
                })
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}