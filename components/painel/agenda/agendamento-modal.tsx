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
import { salvarProntuario } from '@/actions/prontuario';
import { carregarDetalhesAgendamento } from '@/actions/agendamento';


type Props = {
  isOpen: boolean
  onClose: () => void
  agendaSelecionada: Agenda | null
  onStatusChange: (idAgenda: string, novoStatus: string) => void
}


export function ModalDetalhesAgendamento({ isOpen, onClose, agendaSelecionada, onStatusChange }: Props) {
  const [analise, setAnalise] = useState('')
  const [resultados, setResultados] = useState('')
  const [loading, setLoading] = useState(false)
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState<Agendamento | null>(null)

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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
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
      onClose()
    } else {
      alert(resposta.erro)
    }

    setLoading(false)
  }

  const handleConcluirConsulta = () => {}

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
              <p className="text-sm">{maskCartaoSus(agendamentoSelecionado.paciente.cartao_sus)}</p>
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

        <DialogFooter className="mt-6 border-t pt-4">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Voltar
          </Button>
          <Button
            onClick={handleConcluirConsulta}
            disabled={loading}
            className="gap-2 bg-green-600 text-white hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4" />
            Marcar Consulta como Concluída
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}