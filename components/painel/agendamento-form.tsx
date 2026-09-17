'use client'

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/field';
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { maskCPF } from '@/lib/masks';

interface Paciente {
  id_paciente: string
  cartao_sus: string
  usuario: {
    nome: string,
    cpf: string
  }
}

interface Especialista {
  id_especialista: string
  conselho: string
  numero_registro: string
  especialidade: string
  usuario: {
    nome: string
  }
}

interface Agenda {
  id_agenda: string
  data_hora: Date | string
  status: string
  id_especialista: string
  especialista: {}
}


interface PacienteResponse { pacientes: Paciente[] }
interface EspecialistaResponse { especialistas: Especialista[] }
interface AgendasRespose { agendas: Agenda[] }

export function AgendamentoForm() {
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
  const [agendas, setAgendas] = useState<AgendasRespose['agendas']>([])
  const [agendasAgrupadas, setAgendasAgrupadas] = useState<Agenda[]>([])

  const diasDisponiveis = Object.keys(agendasAgrupadas).sort();

  const [diaSelecionado, setDiaSelecionado] = useState<string | null>(
    diasDisponiveis[0] || null // Seleciona o primeiro dia automaticamente
  );

  function agruparAgendasPorDia(agendas: Agenda[]) {
    const agendasAgrupadas: Record<string, Agenda[]> = {};

    agendas.forEach((agenda) => {
      const data = new Date(agenda.data_hora);

      // Cria a chave no formato "YYYY-MM-DD" usando UTC para evitar erros de fuso
      const diaString = data.toLocaleDateString('en-CA', { timeZone: 'UTC' });

      if (!agendasAgrupadas[diaString]) {
        agendasAgrupadas[diaString] = [];
      }

      agendasAgrupadas[diaString].push(agenda);
    });

    // Opcional: Ordenar os horários de cada dia do mais cedo para o mais tarde
    Object.keys(agendasAgrupadas).forEach(dia => {
      agendasAgrupadas[dia].sort((a, b) =>
        new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime()
      );
    });

    return agendasAgrupadas;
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

  const fetchEspecialistas = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/especialistas?simples=true}`)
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
      const response = await fetch(`/api/agendas?status=DISPONIVEL&id_especialista=${especialista.id_especialista}`)
      if (!response.ok) {
        throw new Error('Erro ao buscar agendas do especialista')
      }

      const data: AgendasRespose = await response.json()
      if (data) {
        setAgendas(data.agendas)
        setAgendasAgrupadas(data.agendas)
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
    setLoading(true)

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
    console.log(agendas)
    return

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()
      if (!response.ok || data.error) {
        setErro(data.error || 'Ocorreu um erro ao criar a conta.' + (data.message ? ` Detalhes: ${data.message}` : ''))
        return
      }

      alert('Conta criada com sucesso! Você será redirecionado para a página de login.')
      setErro(null)

      router.push('/login')
    } catch (error: any) {
      setErro('Ocorreu um erro ao criar a conta. Tente novamente.' + (error instanceof Error ? ` Detalhes: ${error.message}` : ''))
    } finally {
      setLoading(false)
    }
  }

  const convertDateTime = (dataIso: Date) => {
    if (!dataIso) return '-';

    const data = typeof dataIso === 'string' ? new Date(dataIso) : dataIso;

    if (isNaN(data.getTime())) return 'Data/Hora inválida';

    const diaSemana = data.toLocaleDateString('pt-BR', {
      timeZone: 'UTC',
      weekday: 'long',
    });

    // Capitaliza a primeira letra do dia da semana (ex: "Quarta-feira")
    const diaSemanaFormatado = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);

    // Formata a data e a hora (ex: "16/09/2026 às 15:30")
    const dataEHora = data.toLocaleString('pt-BR', {
      timeZone: 'UTC',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(', ', ' às ');

    return `${diaSemanaFormatado}, ${dataEHora}`;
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

      <Field id="agenda" label="Horários da Agenda Disponíveis" required>
        {(fieldProps) => (
          <Select
            value={formData.agenda?.id_agenda || ""}
            onValueChange={handleAgenda}
          >
            <SelectTrigger id="agenda" className="w-full">
              <SelectValue placeholder="Selecione o horário da consulta">
                {formData.agenda
                  ? `${formData.agenda?.data_hora}`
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
      </Field>


      {erro && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}


      <Button type="submit" size="lg" className="h-18 lg:h-11 w-full text-base">
        <LogIn className="size-5" />
        Cadastrar
      </Button>

    </form>
  )
}
