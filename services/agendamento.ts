import { prisma } from '@/lib/prisma'

// Busca a próxima consulta futura do paciente
export async function buscarProximaConsultaPaciente(idPaciente: string) {
  const agendamento = await prisma.agendamento.findFirst({
    where: {
      id_paciente: idPaciente,
      agenda: {
        data_hora: { gte: new Date() },
        status: 'RESERVADO'
      }
    },
    orderBy: { agenda: { data_hora: 'asc' } },
    include: {
      agenda: {
        include: {
          especialista: {
            select: { especialidade: true, usuario: { select: { nome: true } } }
          }
        }
      }
    }
  })

  // Se não achar nada, retorna null direto daqui
  if (!agendamento) return null

  // Já formata e devolve limpo para o Front-end
  return {
    id_agendamento: agendamento.id_agendamento,
    data_hora: agendamento.agenda.data_hora,
    status: agendamento.agenda.status as 'RESERVADO',
    especialista: agendamento.agenda.especialista
  }
}

// Busca o histórico de consultas passadas/concluídas/canceladas
export async function buscarHistoricoPaciente(idPaciente: string) {
  const agendamentos = await prisma.agendamento.findMany({
    where: {
      id_paciente: idPaciente,
      OR: [
        { agenda: { data_hora: { lt: new Date() } } },
        { agenda: { status: { in: ['CONCLUIDO', 'CANCELADO'] } } }
      ]
    },
    orderBy: { agenda: { data_hora: 'desc' } },
    take: 5,
    include: {
      agenda: {
        include: {
          especialista: {
            select: { especialidade: true, id_especialista: true, usuario: { select: { nome: true, sexo:true } } }
          }
        }
      }
    }
  })

  // Já formata o array inteiro e devolve limpo
  return agendamentos.map(item => ({
    id_agendamento: item.id_agendamento,
    data_hora: item.agenda.data_hora,
    id_agenda: item.id_agenda,
    status: item.agenda.status as 'CONCLUIDO' | 'CANCELADO' | 'RESERVADO',
    id_especialista: item.agenda.id_especialista,
    especialista: item.agenda.especialista
  }))
}

export async function buscarAgendamentoPorId(idAgendamento: string) {
  const agendamento = await prisma.agendamento.findUnique({
    where: {
      id_agendamento: idAgendamento
    },
    // Trocamos para 'include' para facilitar a extração dos relacionamentos
    include: {
      agenda: {
        include: {
          especialista: {
            include: { usuario: { select: { nome: true } } }
          }
        }
      },
      // 1. FUNDAMENTAL: Trazer o paciente e o nome dele
      paciente: {
        include: {
          usuario: { select: { nome: true, cpf: true } }
        }
      },
      // 2. FUNDAMENTAL: Trazer o prontuário (se existir) para edição
      prontuario: true 
    }
  })

  // Se não achar nada, retorna null direto daqui
  if (!agendamento) return null

  // Já formata e devolve limpo mantendo a estrutura que o Front-end espera
  return {
    id_agendamento: agendamento.id_agendamento,
    data_solicitacao: agendamento.data_solicitacao,
    id_paciente: agendamento.id_paciente,
    id_agenda: agendamento.id_agenda,
    
    // Mantemos dentro do objeto 'agenda' para o dataFormatada não quebrar
    agenda: {
      data_hora: agendamento.agenda.data_hora,
      status: agendamento.agenda.status as 'RESERVADO' | 'CONCLUIDO' | 'CANCELADO',
      especialista: agendamento.agenda.especialista
    },

    // Formatamos o paciente para ficar fácil de ler no Modal
    paciente: {
      nome: agendamento.paciente.usuario.nome,
      cpf: agendamento.paciente.usuario.cpf,
      cartao_sus: agendamento.paciente.cartao_sus,
      usuario: agendamento.paciente.usuario
    },

    // 3. Devolvemos o prontuário formatado (ou null se for a primeira vez do paciente)
    prontuario: agendamento.prontuario ? {
      analise: agendamento.prontuario.analise,
      resultados: agendamento.prontuario.resultados
    } : null
  }
}