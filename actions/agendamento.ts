'use server' // <-- OBRIGATÓRIO! Isso transforma a função numa ponte segura.

import { buscarAgendamentoPorId } from '@/services/agendamento' 

export async function carregarDetalhesAgendamento(idAgendamento: string) {
  try {
    const dados = await buscarAgendamentoPorId(idAgendamento)
    return dados
  } catch (error) {
    console.error("Erro ao buscar agendamento:", error)
    return null
  }
}