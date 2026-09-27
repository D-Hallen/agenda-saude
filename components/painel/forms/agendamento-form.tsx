'use client'

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { maskCPF } from '@/lib/masks';
import { Agenda, convertDateTime, Especialista, Paciente } from '@/lib/utils';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../ui/alert-dialog';
import { useSearchParams } from 'next/navigation'


const extrairDia = (dataIso: string | Date) => {
  const data = typeof dataIso === "string" ? new Date(dataIso) : dataIso;
  // return data.toLocaleDateString("pt-BR", { timeZone: "UTC",  }); // Ex: "16/09/2026"
  const diaSemana = data.toLocaleDateString('pt-BR', {
    timeZone: 'UTC',
    weekday: 'long',
  });

  // Capitaliza a primeira letra do dia da semana (ex: "Quarta-feira")
  const diaSemanaFormatado = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);
  const diaFormatado = data.toLocaleDateString("pt-BR", { timeZone: "UTC", }); // Ex: "16/09/2026"
  return `${diaSemanaFormatado}, ${diaFormatado}`
};

const extrairHora = (dataIso: string | Date) => {
  const data = typeof dataIso === "string" ? new Date(dataIso) : dataIso;
  return data.toLocaleTimeString("pt-BR", { timeZone: "UTC", hour: "2-digit", minute: "2-digit" }); // Ex: "15:30"
};

interface PacienteResponse { pacientes: Paciente[] }
interface EspecialistaResponse { especialistas: Especialista[] }
interface AgendasResponse { agendas: Agenda[] }

interface Props {
  especialistaIdUrl: string | null,
  agendaIdUrl: string | null
}

export function AgendamentoForm({ especialistaIdUrl, agendaIdUrl }: Props) {
  const router = useRouter()

  const [formData, setFormData] = useState<{
    paciente: Paciente | null
    especialista: Especialista | null
    agenda: Agenda | null
  }>({
    paciente: null,
    especialista: null,
    agenda: null
  })

  const camposObrigatorios = [
    { key: 'paciente', label: 'Paciente' },
    { key: 'especialista', label: 'Especialista' },
    { key: 'agenda', label: 'Agenda' }
  ]

  const [erro, setErro] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [pacientes, setPacientes] = useState<PacienteResponse['pacientes']>([])
  const [especialistas, setEspecialistas] = useState<EspecialistaResponse['especialistas']>([])
  const [error, setError] = useState('')
  const [agendas, setAgendas] = useState<AgendasResponse['agendas']>([])
  const [diaFiltro, setDiaFiltro] = useState<string>("");
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const diasUnicos = Array.from(
    new Set(agendas.map((a) => extrairDia(a.data_hora)))
  );

  const agendasFiltradas = agendas.filter(
    (a) => extrairDia(a.data_hora) === diaFiltro
  );

  const handleDiaFiltro = (dia: string | null) => {
    setDiaFiltro(dia ?? "");
    setFormData((prev) => ({ ...prev, agenda: null }));
  };

  const fetchPacientes = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/pacientes?simples=true`)
      if (!response.ok) {
        throw new Error('Erro ao buscar pacientes')
      }

      const data: PacienteResponse = await response.json()
      if (data) {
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

  const fetchEspecialistas = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/especialistas?simples=true`)
      if (!response.ok) {
        throw new Error('Erro ao buscar especialistas')
      }

      const data: EspecialistaResponse = await response.json()
      if (data) {
        // console.log('Especialistas:', data.especialistas)
        setEspecialistas(data.especialistas)
      } else {
        setEspecialistas([])
      }
    } catch (error: any) {
      setError(error.message)
      console.error('Erro ao buscar especialistas:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAgenda = async (especialista: Especialista) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/agendas?status=DISPONIVEL&novas=true&id_especialista=${especialista.id_especialista}`)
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

  useEffect(() => {
    fetchPacientes()
    fetchEspecialistas()
  }, [])

  useEffect(() => {
    if (especialistaIdUrl && especialistas.length > 0 && !formData.especialista) {
      const especialistaEncontrado = especialistas.find(e => e.id_especialista === especialistaIdUrl)
      if (especialistaEncontrado) {
        setFormData(prev => ({ ...prev, especialista: especialistaEncontrado }))
        fetchAgenda(especialistaEncontrado) // Dispara a busca de agendas dele
      }
    }
  }, [especialistaIdUrl, especialistas, formData.especialista])

  // C. Quando as agendas desse médico chegarem, verifica a PROP da URL
  useEffect(() => {
    if (agendaIdUrl && agendas.length > 0 && !formData.agenda) {
      const agendaEncontrada = agendas.find(a => a.id_agenda === agendaIdUrl)

      if (agendaEncontrada) {
        setFormData(prev => ({ ...prev, agenda: agendaEncontrada }))
        setDiaFiltro(extrairDia(agendaEncontrada.data_hora)) // Ajusta o layout visual
      } 
    }
  }, [agendaIdUrl, agendas, formData.agenda])

  const handlePaciente = (idSelecionado: string | null) => {
    if (!idSelecionado) return

    const paciente = pacientes.find(
      (e) => e.id_paciente === idSelecionado
    );

    if (paciente) {
      setFormData((prev) => ({
        ...prev,
        paciente: paciente,
      }));
    }
  };
  const handleAgenda = (idSelecionado: string | null) => {
    if (!idSelecionado) return

    const agenda = agendas.find(
      (e) => e.id_agenda === idSelecionado
    );

    if (agenda) {
      setFormData((prev) => ({
        ...prev,
        agenda: agenda,
      }));
    }
  };

  const handleEspecialista = async (idSelecionado: string | null) => {
    if (!idSelecionado) return

    const especialista = especialistas.find(
      (e) => e.id_especialista === idSelecionado
    );

    if (especialista) {
      setFormData((prev) => ({
        ...prev,
        especialista: especialista,
        agenda: null
      }));
    }

    if (!especialista) return
    fetchAgenda(especialista)
  }

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErro(null)

    const campoVazio = camposObrigatorios.find(({ key }) => {
      const valor = String(formData[key as keyof typeof formData] ?? '').trim()
      return valor === ''
    })

    if (campoVazio) {
      setErro(`O campo "${campoVazio.label}" é obrigatório.`)
      setLoading(false)
      return
    }
    console.log(formData)
    setConfirmDialogOpen(true)
    return
  }

  const handleCreation = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/agendamento', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id_agenda: formData.agenda?.id_agenda,
          id_paciente: formData.paciente?.id_paciente
        })
      })
      const data = await response.json()
      if (!response.ok || data.error) {
        setErro(data.error || 'Ocorreu um erro ao criar agendamento.' + (data.message ? ` Detalhes: ${data.message}` : ''))
        return
      }

      alert('Agendamento realizado com sucesso!')
      setErro(null)
      router.push('/painel')
    } catch (error: any) {
      setErro('Ocorreu um erro ao criar o agendamento. Tente novamente.' + (error instanceof Error ? ` Detalhes: ${error.message}` : ''))
    } finally {
      setLoading(false)
      setConfirmDialogOpen(false)
    }

  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 ">
      {
        loading ? (
          <div className="fixed flex items-center justify-center border rounded-lg p-4 mb-4 bg-muted/80">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <p>Carregando...</p>
          </div>
        ) : (
          <></>
        )
      }
      <Field id="paciente" label="Paciente" required>
        {(fieldProps) => (
          <Select
            value={formData.paciente?.id_paciente || ""}
            onValueChange={handlePaciente}
          >
            <SelectTrigger id="especialista" className="w-full">
              <SelectValue placeholder="Selecione o especialista da consulta">
                {formData.paciente
                  ? `${formData.paciente.usuario.nome} - ${maskCPF(formData.paciente.usuario.cpf)}`
                  : "Selecione o paciente da consulta"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {pacientes.map((e) => (
                // O value transporta apenas a string única
                <SelectItem key={e.id_paciente} value={e.id_paciente}>
                  {e.usuario.nome} - {maskCPF(e.usuario.cpf)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>
      <Field id="especialista" label="Especialista" required>
        {(fieldProps) => (
          <Select
            value={formData.especialista?.id_especialista || ""}
            onValueChange={handleEspecialista}
          >
            <SelectTrigger id="especialista" className="w-full">
              <SelectValue placeholder="Selecione o especialista da consulta">
                {formData.especialista
                  ? `${formData.especialista.usuario.nome} - ${formData.especialista.especialidade}`
                  : "Selecione o especialista da consulta"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {especialistas.map((e) => (
                // O value transporta apenas a string única
                <SelectItem key={e.id_especialista} value={e.id_especialista}>
                  {e.usuario.nome} - {e.especialidade}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>
      <Field id="dia_filtro" label="Data da Consulta" required>
        {(fieldProps) => (
          <Select
            value={diaFiltro}
            onValueChange={handleDiaFiltro}
            disabled={formData.especialista == null}
          >
            <SelectTrigger id="dia_filtro" className="w-full">
              <SelectValue placeholder="Selecione o dia">
                {diaFiltro || "Selecione o dia"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {diasUnicos.length > 0 ? (diasUnicos.map((dia) => (
                <SelectItem key={dia} value={dia}>
                  {dia}
                </SelectItem>
              ))) : (
                <div className="p-2 text-sm text-muted-foreground text-center">
                  Nenhum dia disponível com esse especialista.
                </div>
              )}
            </SelectContent>
          </Select>
        )}
      </Field>

      <Field id="agenda" label="Horários Disponíveis" required>
        {(fieldProps) => (
          <Select
            value={formData.agenda?.id_agenda || ""}
            onValueChange={handleAgenda} // Sua função original que atualiza o formData
            disabled={!diaFiltro} // O campo fica bloqueado até escolherem o dia!
          >
            <SelectTrigger id="agenda" className="w-full">
              <SelectValue placeholder="Selecione o horário">
                {formData.agenda
                  ? extrairHora(formData.agenda.data_hora)
                  : "Selecione o horário"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {agendasFiltradas.length > 0 ? (
                agendasFiltradas.map((e) => (
                  <SelectItem key={e.id_agenda} value={e.id_agenda}>
                    {extrairHora(e.data_hora)}
                  </SelectItem>
                ))
              ) : (
                <div className="p-2 text-sm text-muted-foreground text-center">
                  Nenhum horário disponível.
                </div>
              )}
            </SelectContent>
          </Select>
        )}
      </Field>


      {/* <Field id="agenda" label="Horários da Agenda Disponíveis" required>
        {(fieldProps) => (
          <Select
            value={formData.agenda?.id_agenda || ""}
            onValueChange={handleAgenda}
          >
            <SelectTrigger id="agenda" className="w-full">
              <SelectValue placeholder="Selecione o horário da consulta">
                {formData.agenda
                  ? `${convertDateTime(formData.agenda?.data_hora)}`
                  : "Selecione o horário da consulta"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {agendas.map((e) => (
                // O value transporta apenas a string única
                <SelectItem key={e.id_agenda} value={e.id_agenda}>
                  {convertDateTime(e.data_hora)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field> */}


      {erro && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}


      <Button type="submit" size="lg" className="h-18 lg:h-11 w-full text-base">
        <LogIn className="size-5" />
        Cadastrar
      </Button>

      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirme o agendamento</AlertDialogTitle>
            <AlertDialogDescription>
              <span>Deseja agendar uma consulta do paciente <b className="text-primary">{formData.paciente?.usuario.nome}</b> com  <b className="text-primary">{formData.especialista?.usuario.nome}</b> em </span>
              <span className="text-primary font-bold">{formData.agenda?.data_hora ? convertDateTime(formData.agenda?.data_hora) : ''}</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant={"default"} onClick={handleCreation}>Agendar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}
