import 'server-only'
import { prisma } from '@/lib/prisma'
import { startOfDay, endOfDay } from 'date-fns'

export async function buscarEstatisticasDoDia() {
  const hoje = new Date()
  const inicioDoDia = startOfDay(hoje)
  const fimDoDia = endOfDay(hoje)


  const [totalConsultas, vagasLivres, atendimentosConcluidos] = await prisma.$transaction([

    prisma.agenda.count({
      where: {
        data_hora: { gte: inicioDoDia, lte: fimDoDia },
        status: { in: ['RESERVADO', 'CONCLUIDO'] }
      }
    }),

    prisma.agenda.count({
      where: {
        data_hora: { gte: inicioDoDia, lte: fimDoDia },
        status: 'DISPONIVEL'
      }
    }),

    prisma.agenda.count({
      where: {
        data_hora: { gte: inicioDoDia, lte: fimDoDia },
        status: 'CONCLUIDO'
      }
    })
  ])

  return {
    totalConsultas,
    vagasLivres,
    atendimentosConcluidos
  }
}

// MÉDICOS DE PLANTÃO
export async function buscarMedicosDoDia() {
  const hoje = new Date()
  const inicioDoDia = startOfDay(hoje)
  const fimDoDia = endOfDay(hoje)

  // Busca apenas os médicos que têm alguma agenda (qualquer status) cadastrada para hoje
  const especialistas = await prisma.especialista.findMany({
    where: {
      agendas: {
        some: { data_hora: { gte: inicioDoDia, lte: fimDoDia } }
      }
    },
    include: {
      usuario: { select: { nome: true } },
      agendas: {
        where: {
          data_hora: { gte: inicioDoDia, lte: fimDoDia },
          status: { in: ['RESERVADO', 'CONCLUIDO'] }
        }
      }
    }
  })

  // Transforma os dados brutos do Prisma no formato exato que a tela precisa
  const medicosFormatados = especialistas.map((esp) => {
    const totalAgendados = esp.agendas.length
    const atendidos = esp.agendas.filter(a => a.status === 'CONCLUIDO').length

    return {
      id_especialista: esp.id_especialista,
      nome: esp.usuario.nome,
      especialidade: esp.especialidade,
      totalAgendados,
      atendidos
    }
  })

  // Ordena para que os médicos com mais pacientes fiquem no topo da lista
  return medicosFormatados.sort((a, b) => b.totalAgendados - a.totalAgendados)
}

//FILA DE PACIENTES DO DIA (Tabela Central)
export async function buscarFilaDoDia() {
  const hoje = new Date()
  const inicioDoDia = startOfDay(hoje)
  const fimDoDia = endOfDay(hoje)

  const agendamentos = await prisma.agendamento.findMany({
    where: {
      agenda: {
        data_hora: { gte: inicioDoDia, lte: fimDoDia },
        status: { in: ['RESERVADO', 'CONCLUIDO'] }
      }
    },
    include: {
      paciente: {
        include: { usuario: { select: { nome: true } } }
      },
      agenda: {
        include: {
          especialista: { include: { usuario: { select: { nome: true } } } }
        }
      }
    },
    orderBy: {
      agenda: { data_hora: 'asc' }
    }
  })

  // Formata o array para limpar dados sensíveis antes de enviar para o Client
  return agendamentos.map((ag) => {
    const hora = new Date(ag.agenda.data_hora).toLocaleTimeString('pt-BR', {
      timeZone: 'UTC', 
      hour: '2-digit', 
      minute: '2-digit'
    })

    return {
      id_agendamento: ag.id_agendamento,
      hora,
      pacienteNome: ag.paciente.usuario.nome,
      especialistaNome: ag.agenda.especialista.usuario.nome,
      status: ag.agenda.status as 'RESERVADO' | 'CONCLUIDO' | 'CANCELADO'
    }
  })
}