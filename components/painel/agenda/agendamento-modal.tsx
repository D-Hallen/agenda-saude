'use client'

import { useState } from 'react'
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
import { Agenda } from '@/lib/utils';
import { maskCartaoSus } from '@/lib/masks';


type Props = {
  isOpen: boolean
  onClose: () => void
  agendaSelecionada: Agenda | null
  onStatusChange: (idAgenda: string, novoStatus: string) => void 
}


export function ModalDetalhesAgendamento({ isOpen, onClose, agendaSelecionada, onStatusChange }: Props) {
  const [prontuario, setProntuario] = useState({
    analise: '',
    resultados: '',
    id_agendamento: agendaSelecionada?.agendamento?.id_agendamento
  })
  const [loading, setLoading] = useState(false)

  // Trava de segurança: Se não tiver agenda selecionada ou se for um horário vago (sem agendamento), não renderiza
  if (!agendaSelecionada || !agendaSelecionada.agendamento) return null

  // Formatação de data amigável ignorando o fuso horário local
  const dataFormatada = new Date(agendaSelecionada.data_hora).toLocaleString('pt-BR', {
    timeZone: 'UTC',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).replace(', ', ' às ')

  const handleSalvarProntuario = async () => {
    try {
      setLoading(true)
      
      alert('Prontuário salvo com sucesso!')
    } catch (error) {
      console.error(error)
      alert('Erro ao salvar prontuário.')
    } finally {
      setLoading(false)
    }
  }

  const handleConcluirConsulta = async () => {
    try {
      setLoading(true)
      
      const response = await fetch(`/api/agendas/${agendaSelecionada.id_agenda}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CONCLUIDO' })
      })

      if (!response.ok) throw new Error('Falha ao concluir consulta')

      alert('Consulta marcada como concluída!')
      onStatusChange(agendaSelecionada.id_agenda, 'CONCLUIDO')
      onClose()
      
    } catch (error) {
      console.error(error)
      alert('Erro ao atualizar status.')
    } finally {
      setLoading(false)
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
              <Label className="flex items-center gap-1 text-xs text-muted-foreground"><User className="h-3 w-3"/> Paciente</Label>
              <p className="font-medium">{agendaSelecionada.agendamento.paciente.usuario.nome}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Cartão SUS</Label>
              <p className="text-sm">{maskCartaoSus(agendaSelecionada.agendamento.paciente.cartao_sus)}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label className="flex items-center gap-1 text-xs text-muted-foreground"><Stethoscope className="h-3 w-3"/> Médico(a)</Label>
              {/* Ajuste o caminho de 'usuario.nome' conforme a sua interface Especialista */}
              <p className="font-medium">{agendaSelecionada.especialista?.usuario?.nome}</p>
              <p className="text-xs text-muted-foreground">{agendaSelecionada.especialista?.especialidade}</p>
            </div>
            <div>
              <Label className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3"/> Data e Hora</Label>
              <p className="text-sm font-semibold text-primary">{dataFormatada}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Label htmlFor="prontuario" className="text-base font-semibold">Resultados da Consulta</Label>
          <Textarea
            id="prontuario"
            placeholder="Digite os resultados obtidos através da analise do paciente"
            className="min-h-[150px] resize-none"
            value={prontuario.resultados}
            onChange={(e) => setProntuario((prevData) => ({ ...prevData, resultados: e.target.value }))}
          />

          <Label htmlFor="prontuario" className="text-base font-semibold">Análise Médica</Label>
          <Textarea
            id="prontuario"
            placeholder="Digite os sintomas, evolução clínica, prescrições e orientações dadas ao paciente..."
            className="min-h-[150px] resize-none"
            value={prontuario.analise}
            onChange={(e) => setProntuario((prevData) => ({ ...prevData, analise: e.target.value }))}
          />
          <div className="flex justify-end">
             <Button variant="default" size="default" onClick={handleSalvarProntuario} disabled={loading || !prontuario.analise.trim() || !prontuario.resultados.trim()} className="gap-2">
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