import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface Paciente {
  id_paciente: string
  cartao_sus: string
  usuario: {
    nome: string,
    cpf: string
  }
}

export interface Especialista {
  id_especialista: string
  conselho: string
  numero_registro: string
  especialidade: string
  usuario: {
    nome: string
    sexo: string
  }
}

export interface Administrador {
  id_administrador: string
  cargo: cargoAdmin
  usuario: {
    nome: string
    sexo: string
  }
}

export interface Agenda {
  id_agenda: string
  data_hora: Date | string
  status: string
  id_especialista: string
  especialista: Especialista
  agendamento?: {
    id_agendamento: string;
    data_solicitacao: string | Date
    paciente: {
      cartao_sus: string | null;
      usuario: {
        nome: string;
      };
    };
  } | null;
}
export interface Agendamento {
  id_agendamento: string
  data_solicitacao: Date
  id_paciente: string
  id_agenda: string
  paciente: {
    id_paciente: string
    cartao_sus: string
    id_usuario: string
    usuario: {
      nome: string
      cpf: string
    }
  }
  agenda: {
    id_agenda: string
    data_hora: Date
    status: AgendamentoStatus
    id_especialista: string
    especialista: {
      especialidade: string
      usuario: {
        nome: string
        sexo: string
      }
    }
  }
  prontuario?: Prontuario
}

export interface Prontuario {
  id_prontuario: string
  analise: string
  resultados: string

  id_agendamento: string
  agendamento: Agendamento
}

export type AgendamentoStatus = 'RESERVADO' | 'DISPONIVEL' | 'CONCLUIDO' | 'CANCELADO'

type cargoAdmin = [
  "COORDENADOR",
  "RECEPCAO",
  "GESTOR",
  "TI"
]


export const convertDateTime = (dataIso: Date | string) => {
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