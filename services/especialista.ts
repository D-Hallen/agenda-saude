import 'server-only'
import { prisma } from '@/lib/prisma'
import { startOfDay, endOfDay } from 'date-fns'

export async function buscarPainelEspecialista(idUsuario: string) {
  const especialista = await prisma.especialista.findFirst({
    where: { id_usuario: idUsuario },
    include: { usuario: { select: { nome: true, sexo: true} } }
  })

  if (!especialista) return null
  const hoje = new Date()
  const agendasDoDia = await prisma.agenda.findMany({
    where: {
      id_especialista: especialista.id_especialista,
      data_hora: { 
        gte: startOfDay(hoje), 
        lte: endOfDay(hoje) 
      }
    },
    orderBy: { data_hora: 'asc' },
    include: {
      especialista: { 
        include: { usuario: { select: { nome: true, sexo: true  } } } 
      },
      agendamento: {
        include: {
          paciente: {
            select: {
              cartao_sus: true,
              usuario: { select: { nome: true, cpf: true } }
            }
          }
        }
      }
    }
  })

  const totalConsultas = agendasDoDia.filter(a => a.status === 'RESERVADO' || a.status === 'CONCLUIDO').length
  const concluidas = agendasDoDia.filter(a => a.status === 'CONCLUIDO').length
  const aguardando = agendasDoDia.filter(a => a.status === 'RESERVADO').length

  return {
    medicoNome: especialista.usuario.nome,
    metricas: { totalConsultas, concluidas, aguardando },
    agendas: agendasDoDia
  }
}