'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function salvarProntuario(idAgendamento: string, analise: string, resultados: string) {
  try {
    const prontuarioSalvo = await prisma.prontuario.upsert({
      where: { 
        id_agendamento: idAgendamento 
      },
      update: {
        analise,
        resultados
      },
      create: {
        id_agendamento: idAgendamento,
        analise,
        resultados
      }
    })

    // Dá um refresh invisível nas páginas que listam o histórico para atualizar os dados
    revalidatePath('/historico')
    revalidatePath('/painel')

    return { sucesso: true, dados: prontuarioSalvo }
  } catch (error) {
    console.error("Erro ao salvar prontuário:", error)
    return { sucesso: false, erro: "Falha ao salvar o prontuário." }
  }
}

export async function salvarEConcluirAtendimento(idAgendamento: string, idAgenda: string, analise: string, resultados: string) {
  try {
    const resultado = await prisma.$transaction(async (tx) => {
      
      const prontuario = await tx.prontuario.upsert({
        where: { 
          id_agendamento: idAgendamento 
        },
        update: {
          analise,
          resultados
        },
        create: {
          id_agendamento: idAgendamento,
          analise,
          resultados
        }
      })

      const agendaConcluida = await tx.agenda.update({
        where: { id_agenda: idAgenda },
        data: { status: 'CONCLUIDO' }
      })

      return { prontuario, agendaConcluida }
    })

    // Dá um refresh no cache das páginas que mostram filas e históricos
    revalidatePath('/historico')
    revalidatePath('/painel')
    revalidatePath('/painel/agendar') 

    return { sucesso: true, dados: resultado }
  } catch (error) {
    console.error("Erro ao concluir atendimento:", error)
    return { sucesso: false, erro: "Falha ao concluir o atendimento e salvar o prontuário." }
  }
}