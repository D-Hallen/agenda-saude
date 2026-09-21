'use client'

import { useState, useMemo, useEffect } from 'react'
import { Calendar, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

import {
  adicionarDias,
  adicionarMeses,
  inicioSemana,
} from '@/lib/agenda'
import { cn, Agendamento, Especialista, Agenda, Paciente } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AgendaMensal } from '@/components/painel/agenda/agenda-mensal'
import { AgendaSemanal } from '@/components/painel/agenda/agenda-semanal'
import { AgendaCalendarioCadastro } from '@/components/painel/modal/agenda-cadastro-modal';
import { AgendamentoEditor } from '@/components/painel/agenda/agendamento-editor';

type Visao = 'mensal' | 'semanal'

interface EspecialistasResponse { especialistas: Especialista[] }
interface AgendasResponse { agendas: Agendamento[] }
interface AgendamentoResponse { agendamentos: Agendamento[] }
interface PacienteResponse { pacientes: Paciente[] }

export default function AgendamentosPage() {
  // Data fixa de referência do "hoje" para consistência da demonstração.
  const hoje = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const [visao, setVisao] = useState<Visao>('mensal');
  const [referencia, setReferencia] = useState<Date>(hoje);
  const [filtro, setFiltro] = useState<string>('todos');
  const [loading, setLoading] = useState(false);
  const [especialistas, setEspecialistas] = useState<Especialista[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [agendaModalOpen, setAgendaModalOpen] = useState(false);
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState<Agendamento | null>(null)
  const [agendas, setAgendas] = useState<AgendasResponse['agendas']>([])
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponse['agendamentos']>([])

  const fetchAgenda = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/agendas`)
      if (!response.ok) {
        throw new Error('Erro ao buscar agendas do especialista')
      }

      const data: AgendasResponse = await response.json()
      if (data) {

        setAgendas(data.agendas)
      } else {
        setAgendas([])
      }
    } catch (error: any) {
      setError(error.message)
      console.error('Erro ao buscar agendas do especialista:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAgendamentos = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/agendas`)
      if (!response.ok) {
        throw new Error('Erro ao buscar agendas do especialista')
      }

      const data: AgendasResponse = await response.json()
      if (data) {

        setAgendas(data.agendas)
      } else {
        setAgendas([])
      }
    } catch (error: any) {
      setError(error.message)
      console.error('Erro ao buscar agendas do especialista:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchEspecialistas = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/especialistas?simples=true`)
      if (!response.ok) {
        throw new Error('Erro ao buscar especialistas')
      }

      const data: EspecialistasResponse = await response.json()
      if (data?.especialistas) {
        setEspecialistas(data.especialistas)
      } else {
        setEspecialistas([])
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Erro ao buscar especialistas'
      setError(message)
      console.error('Erro ao buscar especialistas:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPacientes = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/pacientes?simples=true}`)
      if (!response.ok) {
        throw new Error('Erro ao buscar pacientes')
      }

      const data: PacienteResponse = await response.json()
      if (data) {
        // console.log('Pacientes:', data.pacientes)
        setPacientes(data.pacientes)
      } else {
        setPacientes([])
      }
    } catch (error: any) {
      setError(error.message)
      console.error('Erro ao buscar pacientes:', error)
    } finally {
      setLoading(false)
    }
  }



  useEffect(() => {
    fetchEspecialistas()
    fetchAgenda()
    fetchAgendamentos()
    fetchPacientes()
  }, [])

  function navegar(direcao: 1 | -1) {
    setReferencia((atual) =>
      visao === 'mensal' ? adicionarMeses(atual, direcao) : adicionarDias(atual, direcao * 7),
    )
  }

  function selecionarDia(dia: Date) {
    setReferencia(dia)
    setVisao('semanal')
  }

  const retornaNomeEspecialista = (e: Especialista) => {
    let nome = ''
    if (e.conselho != "COREN") {
      e.usuario.sexo == "FEMININO" ? nome += "Dra. " : nome += "Dr. "
    }

    nome += e.usuario.nome.split(" ")[0] + ' ' + e.usuario.nome.split(" ")[1]

    return nome
  }

  const titulo = useMemo(() => {
    if (visao === 'mensal') {
      const texto = referencia.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      return texto.charAt(0).toUpperCase() + texto.slice(1)
    }
    const inicio = inicioSemana(referencia)
    const fim = adicionarDias(inicio, 4)
    const mesmoMes = inicio.getMonth() === fim.getMonth()
    const inicioTexto = inicio.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: mesmoMes ? undefined : 'short',
    })
    const fimTexto = fim.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    return `${inicioTexto} – ${fimTexto}`
  }, [visao, referencia])

  return (
    <div className="flex flex-col gap-4">
      {
        agendaModalOpen && (
          <AgendaCalendarioCadastro
            onClose={() => setAgendaModalOpen(false)}
            onSuccess={() => {
              setAgendaModalOpen(false);
              fetchEspecialistas();
            }
            }
            especialistas={especialistas}
          />
        )
      }
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-center gap-2">
          < Button type="button" variant="default" onClick={() => setAgendaModalOpen(true)
          }>
            <Calendar />
            Cadastrar horários
          </Button >
          <div className="flex items-center rounded-lg border border-border">
            <Button type="button" variant="ghost" size="icon" aria-label={visao === 'mensal' ? 'Mês anterior' : 'Semana anterior'} onClick={() => navegar(-1)}>
              <ChevronLeft className="size-5" />
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label={visao === 'mensal' ? 'Próximo mês' : 'Próxima semana'} onClick={() => navegar(1)}>
              <ChevronRight className="size-5" />
            </Button>
          </div>
          <Button type="button" variant="outline" onClick={() => setReferencia(hoje)}>Hoje</Button>
          <h2 className="ml-1 text-base font-semibold capitalize text-foreground">{titulo}</h2>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filtro-especialista">Especialista</Label>
            <Select value={filtro} onValueChange={(value) => setFiltro(value ?? 'todos')}>
              <SelectTrigger id="filtro-especialista" className="sm:w-60">
                <SelectValue placeholder="Selecione um especialista">
                  {filtro === 'todos'
                    ? 'Todos os especialistas'
                    : (() => {
                      const especialista = especialistas.find((e) => e.id_especialista === filtro)
                      return especialista
                        ? `${retornaNomeEspecialista(especialista)}`
                        : 'Selecione um especialista'
                    })()}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className={"w-full"}>
                <SelectItem value="todos">Todos os especialistas</SelectItem>
                {especialistas.map((e) => (
                  <SelectItem key={e.id_especialista} value={e.id_especialista}>
                    {e.usuario.nome} — {e.especialidade}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div role="group" aria-label="Modo de visualização" className="flex rounded-lg border border-border p-0.5">{(['mensal', 'semanal'] as const).map((v) => <button key={v} type="button" onClick={() => setVisao(v)} aria-pressed={visao === v} className={cn('rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none', visao === v ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>{v}</button>)}</div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />Horário agendado</span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full border border-dashed border-muted-foreground/60" aria-hidden="true" />Horário vago</span>
        {/* {filtro === 'todos' &&
          <span className="ml-auto hidden items-center gap-3 sm:flex">
            {especialistas.map((e) => <span key={e.id_especialista} className="inline-flex items-center gap-1.5">
              <span className={cn('size-2.5 rounded-full')} aria-hidden="true" />{e.usuario.nome}</span>)}</span>} */}
      </div>
      {visao === 'mensal' ?
        <AgendaMensal
          referencia={referencia}
          filtro={filtro}
          hoje={hoje}
          agendamentos={agendamentos}
          pacientes={pacientes}
          especialistas={especialistas}
          onSelecionarDia={selecionarDia}
          onSelecionarAgendamento={setAgendamentoSelecionado} />
        : <AgendaSemanal
          referencia={referencia}
          filtro={filtro}
          hoje={hoje}
          agendamentos={agendamentos}
          pacientes={pacientes}
          especialistas={especialistas}
          onSelecionarAgendamento={setAgendamentoSelecionado} />}
      {agendamentoSelecionado && <AgendamentoEditor agendamento={agendamentoSelecionado} onClose={() => setAgendamentoSelecionado(null)} />}
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarDays className="size-4" aria-hidden="true" />Na visão mensal, clique em um dia para abrir a agenda detalhada da semana.</p>
    </div>
  )
}
