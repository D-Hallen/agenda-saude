'use client'

import { useState } from 'react'
import { CheckCircle, Clock, FileText, User, PlayCircle } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

// Reaproveitamos o Modal que você já tem no projeto
import { Agenda } from '@/lib/utils';
import { ModalDetalhesAgendamento } from '../agenda/agendamento-modal';

type Props = {
  medicoNome: string
  metricas: {
    totalConsultas: number
    concluidas: number
    aguardando: number
  }
  agendas: Agenda[]
}

export default function DashboardEspecialista({ medicoNome, metricas, agendas }: Props) {
  // Estado para controlar a abertura do prontuário
  const [consultaEmAndamento, setConsultaEmAndamento] = useState<Agenda | null>(null)

  // Filtramos os horários disponíveis (vagos) se quisermos focar só nos pacientes
  // Mas mostrar os vagos também ajuda o médico a saber quando ele tem pausa.
  const filaPacientes = agendas.filter(a => a.status !== 'CANCELADO')

  return (
    <div className="flex w-full flex-col space-y-6 p-4 md:p-8">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Olá, Dr(a). {medicoNome.split(' ')[0]}</h1>
        <p className="text-muted-foreground">Aqui está o resumo do seu turno de hoje.</p>
      </div>

      {/* MÉTRICAS RÁPIDAS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pacientes Aguardando</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{metricas.aguardando}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Atendimentos Concluídos</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{metricas.concluidas}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Agendado</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.totalConsultas}</div>
          </CardContent>
        </Card>
      </div>

      {/* FILA DE ATENDIMENTO */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" /> Fila de Hoje
          </CardTitle>
          <CardDescription>
            Selecione um paciente para iniciar o atendimento e abrir o prontuário.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {filaPacientes.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              Você não possui pacientes agendados para hoje.
            </div>
          ) : (
            filaPacientes.map((agenda) => {
              const dataUtc = new Date(agenda.data_hora)
              const hora = dataUtc.toLocaleTimeString('pt-BR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })
              const isLivre = agenda.status === 'DISPONIVEL'
              const isConcluido = agenda.status === 'CONCLUIDO'

              return (
                <div 
                  key={agenda.id_agenda} 
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border p-4 transition-colors ${isLivre ? 'bg-muted/30 border-dashed' : 'bg-card'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-semibold">
                      {hora}
                    </div>
                    
                    {isLivre ? (
                      <div>
                        <p className="font-medium text-muted-foreground">Horário Livre</p>
                        <p className="text-xs text-muted-foreground">Disponível para encaixe</p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-bold text-base">{agenda.agendamento?.paciente.usuario.nome}</p>
                        <p className="text-xs text-muted-foreground">
                          Cartão SUS: {agenda.agendamento?.paciente.cartao_sus}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                    {!isLivre && (
                      <Badge variant="outline" className={
                        isConcluido ? "bg-green-50 text-green-700 border-green-200" : "bg-blue-50 text-blue-700 border-blue-200"
                      }>
                        {isConcluido ? 'Concluído' : 'Aguardando'}
                      </Badge>
                    )}

                    {!isLivre && !isConcluido && (
                      <Button onClick={() => setConsultaEmAndamento(agenda)} className="gap-2">
                        <PlayCircle className="h-4 w-4" /> Atender
                      </Button>
                    )}
                    
                    {isConcluido && (
                      <Button variant="outline" onClick={() => setConsultaEmAndamento(agenda)}>
                        Ver Prontuário
                      </Button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      <ModalDetalhesAgendamento
        isOpen={!!consultaEmAndamento}
        onClose={() => setConsultaEmAndamento(null)}
        agendaSelecionada={consultaEmAndamento}
        onStatusChange={(idAgenda, novoStatus) => {window.location.reload()}}
      />
    </div>
  )
}