'use client'

import * as React from 'react'
import { CalendarDays, Clock3, Save, UserRound, X } from 'lucide-react'

import type { Agendamento, AgendamentoStatus } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'

function formatarData(data: Date) {
  return data.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
}

export function AgendamentoEditor({
  agendamento,
  onClose,
}: {
  agendamento: Agendamento
  onClose: () => void
}) {
  const [status, setStatus] = React.useState<AgendamentoStatus>(agendamento.agenda.status)
  const [nome, setNome] = React.useState(agendamento.paciente.usuario.nome)
  const [cartaoSus, setCartaoSus] = React.useState(agendamento.paciente.cartao_sus)
  const [observacao, setObservacao] = React.useState('')
  const [salvo, setSalvo] = React.useState(false)

  function salvar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSalvo(true)
    window.setTimeout(onClose, 900)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="editor-agendamento-titulo">
        <div className="flex items-start justify-between border-b border-border p-6">
          <div>
            <p className="text-sm font-medium text-primary">Agendamento selecionado</p>
            <h2 id="editor-agendamento-titulo" className="mt-1 text-xl font-semibold text-foreground">Incluir ou alterar agendamento</h2>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Fechar editor">
            <X className="size-5" />
          </Button>
        </div>

        <form onSubmit={salvar} className="flex flex-col gap-6 p-6">
          <div className="grid gap-3 rounded-xl bg-muted/50 p-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <CalendarDays className="size-5 text-primary" aria-hidden="true" />
              <div><p className="text-xs text-muted-foreground">Data</p><p className="font-medium capitalize">{formatarData(agendamento.agenda.data_hora)}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <Clock3 className="size-5 text-primary" aria-hidden="true" />
              <div><p className="text-xs text-muted-foreground">Horário</p><p className="font-medium">{agendamento.agenda.data_hora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p></div>
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <UserRound className="size-5 text-primary" aria-hidden="true" />
              <div><p className="text-xs text-muted-foreground">Especialista</p><p className="font-medium">{agendamento.agenda.especialista.usuario.nome} · {agendamento.agenda.especialista.especialidade}</p></div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2"><Label htmlFor="paciente-editor">Paciente</Label><Input id="paciente-editor" value={nome} onChange={(e) => setNome(e.target.value)} required /></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="sus-editor">Cartão SUS</Label><Input id="sus-editor" value={cartaoSus} onChange={(e) => setCartaoSus(e.target.value)} inputMode="numeric" /></div>
            <div className="flex flex-col gap-1.5"><Label htmlFor="status-editor">Status</Label><Select id="status-editor" value={status} onValueChange={(value) => setStatus(value as AgendamentoStatus)}><option value="RESERVADO">Reservado</option><option value="DISPONIVEL">Disponível</option><option value="CONCLUIDO">Concluido</option><option value="CANCELADO">Cancelado</option></Select></div>
            <div className="flex flex-col gap-1.5 sm:col-span-2"><Label htmlFor="observacao-editor">Observações</Label><textarea id="observacao-editor" value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Adicione uma observação para a equipe da UBS" className="min-h-24 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/40" /></div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="gap-2"><Save className="size-4" aria-hidden="true" />{salvo ? 'Salvo' : 'Salvar agendamento'}</Button>
          </div>
        </form>
      </section>
    </div>
  )
}
