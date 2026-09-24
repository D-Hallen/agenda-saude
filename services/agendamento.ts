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