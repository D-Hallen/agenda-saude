'use client'

import { Calendar, CheckCircle, Clock, FileText, XCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type HistoricoItem = {
  id_agendamento: string
  data_hora: Date | string
  status: 'CONCLUIDO' | 'CANCELADO' | 'RESERVADO'
  // NOVA TIPAGEM:
  prontuario: {
    analise: string
    resultados: string
  } | null
  especialista: {
    nome: string
    especialidade: string
  }
}

type Props = {
  historico: HistoricoItem[]
  nomePaciente: string
  userRole: string
}

export default function HistoricoVisualizacao({ historico, nomePaciente, userRole }: Props) {
  // Flag de controle de segurança visual
  const isProfissional = userRole === 'ESPECIALISTA' || userRole === 'ADMINISTRADOR'

  return (
    <div className="flex w-full flex-col space-y-6 p-4 md:p-8 max-w-5xl mx-auto">
      {/* ... Cabeçalho igual ... */}

      <div className="relative border-l-2 border-muted ml-3 space-y-8 pb-8 mt-6">
        {historico.map((item) => {
          const dataUtc = new Date(item.data_hora)
          const diaMesAno = dataUtc.toLocaleDateString('pt-BR', { timeZone: 'UTC' })
          const hora = dataUtc.toLocaleTimeString('pt-BR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })

          const isConcluido = item.status === 'CONCLUIDO'
          const isCancelado = item.status === 'CANCELADO'

          return (
            <div key={item.id_agendamento} className="relative pl-8">
              {/* Marcador e Cabeçalho do Card (Mantemos o mesmo de antes) ... */}

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-start justify-between pb-4 bg-muted/10">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {item.especialista.especialidade}
                    </CardTitle>
                    <p className="text-sm font-medium mt-1">Dr(a). {item.especialista.nome}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-sm font-bold bg-background px-3 py-1 rounded-md border shadow-sm">
                      {diaMesAno} às {hora}
                    </span>
                    {isConcluido ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Realizado</Badge>
                    ) : isCancelado ? (
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Cancelado</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Agendado/Falta</Badge>
                    )}
                  </div>
                </CardHeader>

                {/* ÁREA DO PRONTUÁRIO (EXIBIÇÃO CONDICIONAL BASEADA NO CARGO) */}
                {item.prontuario ? (
                  <CardContent className="flex flex-col gap-4 border-t p-4">
                    {/* VISÍVEL PARA TODOS: Orientações / Resultados */}
                    {item.prontuario.resultados && (
                      <div className="rounded-md bg-blue-50/50 p-3 border border-blue-100">
                        <p className="flex items-center gap-2 font-semibold text-blue-900 mb-1 text-sm">
                          <FileText className="h-4 w-4" />
                          {isProfissional ? 'Orientações passadas ao Paciente:' : 'Orientações do Especialista:'}
                        </p>
                        <p className="whitespace-pre-wrap text-sm text-blue-800">
                          {item.prontuario.resultados}
                        </p>
                      </div>
                    )}

                    {/* VISÍVEL APENAS PARA PROFISSIONAIS: Análise Técnica */}
                    {(isProfissional && item.prontuario.analise) && (
                      <div className="rounded-md bg-stone-50 p-3 border border-stone-200">
                        <p className="flex items-center gap-2 font-semibold text-stone-700 mb-1 text-sm">
                          <AlertCircle className="h-4 w-4" /> Análise Clínica (Confidencial):
                        </p>
                        <p className="whitespace-pre-wrap text-sm text-stone-600">
                          {item.prontuario.analise}
                        </p>
                      </div>
                    )}

                  </CardContent>
                ) : (
                  <CardContent className="flex flex-col gap-4 border-t p-4">
                    <div className="rounded-md bg-blue-50/50 p-3 border border-blue-100">
                      <p className="flex items-center gap-2 font-semibold text-mist-500 mb-1 text-sm">
                        <FileText className="h-4 w-4" />
                        Nenhuma orientação foi deixada pelo especialista
                      </p>
                    </div>
                  </CardContent>
                )}
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
} 