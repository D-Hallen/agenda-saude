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