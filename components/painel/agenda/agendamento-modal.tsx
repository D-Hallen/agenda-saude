'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { User, Stethoscope, Clock, CheckCircle, Save } from 'lucide-react'
import { Agenda, Agendamento } from '@/lib/utils';
import { maskCartaoSus } from '@/lib/masks';
import { salvarEConcluirAtendimento, salvarProntuario } from '@/actions/prontuario';
import { carregarDetalhesAgendamento } from '@/actions/agendamento';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';


type Props = {
  isOpen: boolean
  onClose: () => void
  agendaSelecionada: Agenda | null
  onStatusChange: (idAgenda: string, novoStatus: string) => void
}

type DetalheAgendamento = NonNullable<Awaited<ReturnType<typeof carregarDetalhesAgendamento>>>

export function ModalDetalhesAgendamento({ isOpen, onClose, agendaSelecionada, onStatusChange }: Props) {
  const [analise, setAnalise] = useState('')
  const [resultados, setResultados] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState<DetalheAgendamento | null>(null)
  const [cancelarDialogOpen, setCancelarDialogOpen] = useState(false)

  useEffect(() => {
    async function buscarDadosNoServidor() {
      if (!isOpen || !agendaSelecionada?.agendamento?.id_agendamento) return;

      setLoading(true)
      try {
        // Pede os dados para a Server Action usando await
        const dados = await carregarDetalhesAgendamento(agendaSelecionada.agendamento.id_agendamento)
        if (!dados) return
        setAgendamentoSelecionado(dados)
        console.log(dados)

        // Se já existir prontuário salvo, preenche os textareas
        if (dados?.prontuario) {
          setAnalise(dados.prontuario.analise || '')
          setResultados(dados.prontuario.resultados || '')
        } else {
          setAnalise('')
          setResultados('')
        }
      } catch (error) {
        console.error("Erro ao buscar detalhes", error)
      } finally {
        setLoading(false)
      }
    }

    // Executa a função
    buscarDadosNoServidor()

  }, [isOpen, agendaSelecionada])

  if (!isOpen) return null
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-background p-6 rounded-lg shadow-lg">
          <p>Carregando prontuário...</p>
        </div>
      </div>
    )
  }

  // Previne erros se os dados não chegarem
  if (!agendamentoSelecionado) return null

  const dataFormatada = new Date(agendamentoSelecionado.agenda.data_hora).toLocaleString('pt-BR', {
    timeZone: 'UTC',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).replace(', ', ' às ')

  const handleSalvarProntuario = async () => {
    setLoading(true)

    const resposta = await salvarProntuario(
      agendamentoSelecionado.id_agendamento,
      analise,
      resultados
    )

    if (resposta.sucesso) {
      alert('Prontuário salvo com sucesso!')
      // onClose()
    } else {
      alert(resposta.erro)
    }

    setLoading(false)
  }

  const handleConcluirConsulta = async () => {
    setErro('')
    if (!agendamentoSelecionado) return;
    if (!analise.trim() || !resultados.trim()) {
      setErro("Por favor, preencha a Análise Clínica e as Orientações antes de concluir.");
      return;
    }
    setLoading(true)

    const resposta = await salvarEConcluirAtendimento(
      agendamentoSelecionado.id_agendamento,
      agendamentoSelecionado.id_agenda,
      analise,
      resultados
    );

    if (resposta.sucesso) {
      alert('Atendimento concluído com sucesso!');
      if (onStatusChange) {
        onStatusChange(agendamentoSelecionado.id_agenda, 'CONCLUIDO');
      }
      onClose();
    } else {
      alert(resposta.erro);
    }

    setLoading(false)
  }

  const handleCancelamento = async () => {
    if (!agendamentoSelecionado) { return }
    const agora = new Date();
    const dataConsulta = new Date(agendamentoSelecionado.agenda.data_hora)

    const diffEmMilissegundos = dataConsulta.getTime() - agora.getTime();
    const diffEmHoras = diffEmMilissegundos / (1000 * 60 * 60);

    if (diffEmHoras <= 0) {
      setErro("Esta consulta já aconteceu ou está em andamento.");
      return;
    }

    if (agendamentoSelecionado.agenda.status == "CONCLUIDO"){
      setErro("Esta consulta já está finalizada.");
      return;
    }

    try {
      setLoading(true)
      setErro('')
      const response = await fetch(`/api/agendamento/${agendamentoSelecionado.id_agendamento}`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Falha ao comunicar com o servidor.');
      }

      alert("Consulta cancelada com sucesso!");
      onClose()
    } catch (error) {
      console.error(error);
      setErro("Ocorreu um erro ao cancelar. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
      setCancelarDialogOpen(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Detalhes do Atendimento</DialogTitle>
          <DialogDescription>
            Consulte as informações do paciente e preencha o prontuário.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 grid grid-cols-1 gap-4 rounded-lg border bg-muted/20 p-4 sm:grid-cols-2">
          <div className="space-y-3">
            <div>
              <Label className="flex items-center gap-1 text-xs text-muted-foreground"><User className="h-3 w-3" /> Paciente</Label>
              <p className="font-medium">{agendamentoSelecionado.paciente.usuario.nome}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Cartão SUS</Label>
              <p className="text-sm">{agendamentoSelecionado.paciente.cartao_sus ? maskCartaoSus(agendamentoSelecionado.paciente.cartao_sus) : 'Não informado'}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label className="flex items-center gap-1 text-xs text-muted-foreground"><Stethoscope className="h-3 w-3" /> Médico(a)</Label>
              {/* Ajuste o caminho de 'usuario.nome' conforme a sua interface Especialista */}
              <p className="font-medium">{agendamentoSelecionado.agenda.especialista?.usuario?.nome}</p>
              <p className="text-xs text-muted-foreground">{agendamentoSelecionado.agenda.especialista?.especialidade}</p>
            </div>
            <div>
              <Label className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" /> Data e Hora</Label>
              <p className="text-sm font-semibold text-primary">{dataFormatada}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Label htmlFor="prontuario" className="text-base font-semibold">Orientações e Resultados</Label>
          <Textarea
            id="prontuario"
            placeholder="Digite os resultados obtidos através da analise do paciente, essas informações ficarão disponíveis para ele depois da consulta"
            className="min-h-[150px] resize-none"
            value={resultados}
            onChange={(e) => setResultados(e.target.value)}
          />

          <Label htmlFor="prontuario" className="text-base font-semibold">Análise Clínica</Label>
          <Textarea
            id="prontuario"
            placeholder="Digite os sintomas, evolução clínica, prescrições e orientações dadas ao paciente, essa informação não será informada ao paciente"
            className="min-h-[150px] resize-none"
            value={analise}
            onChange={(e) => setAnalise(e.target.value)}
          />
          <div className="flex justify-end">
            <Button variant="default" size="default" onClick={handleSalvarProntuario} disabled={loading || !analise.trim() || !resultados.trim()} className="gap-2">
              <Save className="h-4 w-4" /> Salvar Prontuário
            </Button>
          </div>
        </div>

        {erro && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {erro}
          </p>
        )}

        <DialogFooter className="mt-6 border-t pt-4">
          <Button variant="outline" onClick={() => setCancelarDialogOpen(true)} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
            Cancelar Consulta
          </Button>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Voltar
          </Button>
          <Button
            onClick={handleConcluirConsulta}
            disabled={loading || agendaSelecionada?.status == "CONCLUIDO"}
            className="gap-2 bg-green-600 text-white hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4" />
            {agendaSelecionada?.status == "CONCLUIDO" ? "Agendamento já concluido" : "Marcar Consulta como Concluída"}
          </Button>
        </DialogFooter>
      </DialogContent>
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
    </Dialog>
  )
}