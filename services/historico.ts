import 'server-only'
import { prisma } from '@/lib/prisma'

export async function buscarHistoricoCompleto(idPaciente: string) {
  const agendamentos = await prisma.agendamento.findMany({
    where: {
      id_paciente: idPaciente,
      OR: [
        { agenda: { data_hora: { lt: new Date() } } },
        { agenda: { status: { in: ['CONCLUIDO', 'CANCELADO'] } } }
      ]
    },
    orderBy: { agenda: { data_hora: 'desc' } },
    include: {
      prontuario: true, 
      agenda: {
        include: {
          especialista: {
            include: { usuario: { select: { nome: true } } }
          }
        }
      }
    }
  })

  return agendamentos.map(ag => ({
    id_agendamento: ag.id_agendamento,
    data_hora: ag.agenda.data_hora,
    status: ag.agenda.status as 'CONCLUIDO' | 'CANCELADO' | 'RESERVADO',
    prontuario: ag.prontuario ? {
      analise: ag.prontuario.analise,
      resultados: ag.prontuario.resultados
    } : null,
    especialista: {
      nome: ag.agenda.especialista.usuario.nome,
      especialidade: ag.agenda.especialista.especialidade
    }
  }))
}