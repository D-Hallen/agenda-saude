'use client'

import Link from 'next/link'
import { Calendar, Clock, Stethoscope, PlusCircle, FileText, XCircle, CheckCircle, Loader } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Agenda, Agendamento } from '@/lib/utils';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useState } from 'react';
import { useRouter } from 'next/navigation';


type Props = {
  nomePaciente: string
  proximaConsulta: {
    id_agendamento: string,
    data_hora: string,
    status: string,
    especialista: { especialidade: string, usuario:{nome:string}}
  } | null
  historico: Agenda[]
}

// Função utilitária para formatar a data sem sofrer com o fuso horário
function formatarDataUTC(dataIso: string | Date) {
  const data = typeof dataIso === 'string' ? new Date(dataIso) : dataIso
  return {
    dia: data.toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: 'long' }),
    hora: data.toLocaleTimeString('pt-BR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' }),
    diaSemana: data.toLocaleDateString('pt-BR', { timeZone: 'UTC', weekday: 'long' })
  }
}

export default function DashboardPaciente({ nomePaciente, proximaConsulta, historico }: Props) {
  const primeiroNome = nomePaciente.split(' ')[0]
  const [cancelarDialogOpen, setCancelarDialogOpen] = useState(false)
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const router = useRouter()

  const handleCancelamento = async () => {
    if (!proximaConsulta) { return }
    const agora = new Date();
    const dataConsulta = new Date(proximaConsulta.data_hora)

    const diffEmMilissegundos = dataConsulta.getTime() - agora.getTime();
    const diffEmHoras = diffEmMilissegundos / (1000 * 60 * 60);

    if (diffEmHoras <= 0) {
      setErro("Esta consulta já aconteceu ou está em andamento.");
      return;
    }

    if (diffEmHoras < 24) {
      setErro(
        "Cancelamentos só são permitidos com no mínimo 24 horas de antecedência. Em caso de emergência, ligue para a UBS."
      );
      return;
    }

    try{
      setLoading(true)
      setErro('')
      console.log(proximaConsulta)
      const response = await fetch(`/api/agendamento/${proximaConsulta.id_agendamento}`, {
        method: 'PATCH',   
      });

      if (!response.ok) {
        throw new Error('Falha ao comunicar com o servidor.');
      }

      alert("Consulta cancelada com sucesso!");
      router.refresh()
    }catch (error) {
      console.error(error);
      setErro("Ocorreu um erro ao cancelar. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
      setCancelarDialogOpen(false);
    }
  }
  return (
    <div className="flex w-full flex-col space-y-6 p-4 md:p-8">
      {loading && <Loader className="h-8 w-8 animate-spin" />}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Olá, {primeiroNome}!</h1>
        <p className="text-muted-foreground">Bem-vindo(a) ao seu painel da Unidade Básica de Saúde.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          {proximaConsulta ? (
            <Card className="border-primary/50 shadow-sm">
              <CardHeader className="bg-primary/5 pb-4">
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Calendar className="h-5 w-5" />
                  Sua Próxima Consulta
                </CardTitle>
                <CardDescription>
                  Chegue com 15 minutos de antecedência e traga seu Cartão SUS.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground capitalize">
                      {formatarDataUTC(proximaConsulta.data_hora).diaSemana}
                    </p>
                    <p className="text-2xl font-bold">
                      {formatarDataUTC(proximaConsulta.data_hora).dia}
                    </p>
                    <div className="flex items-center gap-2 font-medium text-primary">
                      <Clock className="h-4 w-4" />
                      {formatarDataUTC(proximaConsulta.data_hora).hora}
                    </div>
                  </div>

                  <div className="hidden h-12 w-px bg-border sm:block"></div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Stethoscope className="h-4 w-4" />
                      Especialidade
                    </div>
                    <p className="text-lg font-semibold">{proximaConsulta.especialista.especialidade}</p>
                    <p className="text-sm font-medium">{proximaConsulta.especialista.usuario.nome}</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-3 border-t bg-muted/20 px-6 py-4">
                <Button variant="outline" onClick={() => setCancelarDialogOpen(true)} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                  Cancelar Consulta
                </Button>
                {/* Opcional: Um botão para ver orientações de preparo, se houver */}
              </CardFooter>
            </Card>
          ) : (
            <Card className="flex flex-col items-center justify-center border-dashed p-8 text-center shadow-none">
              <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                <Calendar className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Tudo em dia!</h3>
              <p className="mb-6 max-w-sm text-muted-foreground">
                Você não possui consultas futuras marcadas no momento. Precisando de atendimento, estamos à disposição.
              </p>
              <Link href="/painel/agendar">
                <Button size="lg" className="gap-2">
                  <PlusCircle className="h-5 w-5" />
                  Agendar Nova Consulta
                </Button>
              </Link>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {proximaConsulta && (
            <Card className="bg-primary text-primary-foreground shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Precisa de outro atendimento?</CardTitle>
              </CardHeader>
              <CardContent>
                <Link href="/painel/agendar" className="block w-full">
                  <Button variant="secondary" className="w-full gap-2">
                    <PlusCircle className="h-4 w-4" />
                    Agendar Nova Consulta
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5" />
                Últimas Consultas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {historico.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center">Nenhum histórico encontrado.</p>
              ) : (
                historico.slice(0, 3).map((consulta) => (
                  <div key={consulta.id_agenda} className="flex flex-col gap-2 rounded-lg border p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold">{consulta.especialista.especialidade}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatarDataUTC(consulta.data_hora).dia} • {formatarDataUTC(consulta.data_hora).hora}
                        </p>
                      </div>
                      {consulta.status === 'CONCLUIDO' ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1">
                          <CheckCircle className="h-3 w-3" /> Concluído
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 gap-1">
                          <XCircle className="h-3 w-3" /> Cancelado
                        </Badge>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
            {historico.length > 0 && (
              <CardFooter className="pt-0 border-t mt-4 p-4 pb-4">
                <Link href="/painel/historico" className="w-full">
                  <Button variant="ghost" className="w-full text-primary">
                    Ver todo o histórico
                  </Button>
                </Link>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
      <AlertDialog open={cancelarDialogOpen} onOpenChange={setCancelarDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza que deseja cancelar esse agendamento?</AlertDialogTitle>
            <AlertDialogDescription>
              <span>Esta ação não pode ser desfeita.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction variant={"destructive"} onClick={handleCancelamento}>Cancelar Agendamento</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}