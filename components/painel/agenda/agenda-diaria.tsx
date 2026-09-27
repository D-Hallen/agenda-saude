import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Clock, PlusCircle } from 'lucide-react';
import { Agenda, Agendamento } from '@/lib/utils';
import { maskCartaoSus } from '@/lib/masks';
import { useState } from 'react';
import { ModalDetalhesAgendamento } from './agendamento-modal';
import Link from 'next/link';

// Tipagem expandida: A API deve trazer os dados do paciente quando a vaga estiver RESERVADA


type Props = {
  diaSelecionado: Date;
  agendas: Agenda[];
  onVerDetalhes: (idAgendamento: string) => void;
};

export function AgendaDiaria({ diaSelecionado, agendas, onVerDetalhes }: Props) {
  const [agendaSelecionada, setAgendaSelecionada] = useState<Agenda | null>(null);
  const chaveDiaSelecionado = diaSelecionado.toLocaleDateString('en-CA', { timeZone: 'UTC' });

  const agendasDoDia = agendas.filter((agenda) => {
    const chaveAgenda = new Date(agenda.data_hora).toLocaleDateString('en-CA', { timeZone: 'UTC' });
    return chaveDiaSelecionado === chaveAgenda;
  });
  agendasDoDia.sort((a, b) => new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime());
  const tituloDia = format(diaSelecionado, "EEEE, dd 'de' MMMM", { locale: ptBR });

  return (
    <div className="flex h-full flex-col space-y-4 pl-4">
      <div className="border-b pb-4">
        <h2 className="text-xl font-bold capitalize">{tituloDia}</h2>
        <p className="text-sm text-muted-foreground">
          {agendasDoDia.length} horários cadastrados neste dia.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {agendasDoDia.length === 0 ? (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed">
            <span className="text-sm text-muted-foreground">Nenhuma agenda para este dia.</span>
          </div>
        ) : (
          agendasDoDia.map((agenda) => {
            // Extrai a hora exata ignorando o fuso local (UTC)
            const horaVaga = new Date(agenda.data_hora).toLocaleTimeString('pt-BR', {
              timeZone: 'UTC', hour: '2-digit', minute: '2-digit'
            });

            const isDisponivel = agenda.status === "DISPONIVEL";

            return (
              <Card
                key={agenda.id_agenda}
                className={`transition-colors ${isDisponivel ? 'border-dashed bg-muted/30 hover:bg-muted/50' : 'border-l-4 border-l-primary'}`}
              >
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    {/* Indicador de Horário */}
                    <div className="flex flex-col items-center justify-center rounded-md bg-background px-3 py-1.5 shadow-sm border">
                      <Clock className="mb-1 h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-bold">{horaVaga}</span>
                    </div>

                    {/* Dados do Paciente ou Vaga Livre */}
                    <div className="flex flex-col">
                      {isDisponivel ? (
                        <>
                          <span className="font-medium text-muted-foreground">Vaga Disponível</span>
                          <span>{agenda.especialista.usuario.nome}</span>
                          <span className="text-xs text-muted-foreground/70">Pronta para agendamento</span>
                        </>
                      ) : agenda.agendamento?.paciente ? (
                        <>
                          <span className="font-semibold">{agenda.agendamento.paciente.usuario.nome}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <User className="h-3 w-3" />
                            SUS: {agenda.agendamento.paciente.cartao_sus ? maskCartaoSus(agenda.agendamento.paciente.cartao_sus) : ''}
                          </span>
                        </>
                      ) : (
                        <>
                          <span>{agenda.especialista.usuario.nome}</span>
                          <span className="text-sm text-muted-foreground">Horário já reservado</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Ações (Botões) */}
                  <div>
                    {!agenda.agendamento ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!isDisponivel}
                      >
                        <Link className="flex-row flex gap-2"
                          href={`/painel/agendar?especialista=${agenda.id_especialista}&agenda=${agenda.id_agenda}`}>
                          <PlusCircle className="h-4 w-4" />
                          Agendar
                        </Link>
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2 flex-col">
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                          Reservado
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setAgendaSelecionada(agenda)}
                        >
                          Detalhes
                        </Button>
                        <ModalDetalhesAgendamento
                          isOpen={!!agendaSelecionada}
                          onClose={() => setAgendaSelecionada(null)}
                          agendaSelecionada={agendaSelecionada}
                          onStatusChange={(idAgenda, novoStatus) => {
                            console.log(`Vaga ${idAgenda} atualizada para ${novoStatus}`);
                          }}
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}