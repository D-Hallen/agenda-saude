// app/api/estatisticas/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    // Usamos Promise.all para executar todas as queries ao mesmo tempo,
    // reduzindo o tempo de resposta drasticamente.
    const [
      totalPacientes,
      totalEspecialistas,
      agendasAgrupadas,
      agendamentosHoje
    ] = await Promise.all([
      // 1. Total de Pacientes cadastrados
      prisma.paciente.count(),
      
      // 2. Total de Especialistas cadastrados
      prisma.especialista.count(),
      
      // 3. Contagem de consultas agrupadas por Status
      prisma.agenda.groupBy({
        by: ['status'],
        _count: {
          status: true,
        },
      }),

      // 4. (Bônus) Quantos agendamentos foram criados HOJE
      prisma.agendamento.count({
        where: {
          data_solicitacao: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)), // Início do dia
            lt: new Date(new Date().setHours(23, 59, 59, 999)), // Fim do dia
          }
        }
      })
    ]);

    // Formatamos o retorno do groupBy do Prisma para um objeto simples de ler no front-end
    // O Prisma retorna algo como: [{ status: 'CONCLUIDO', _count: { status: 15 } }, ...]
    // Nós transformamos em: { CONCLUIDO: 15, CANCELADO: 5, ... }
    const statusConsultas = agendasAgrupadas.reduce((acc, curr) => {
      acc[curr.status] = curr._count.status;
      return acc;
    }, {} as Record<string, number>);

    // Garantimos que todos os status existam no objeto, mesmo que o valor seja 0
    const estatisticasFormatadas = {
      total_pacientes: totalPacientes,
      total_especialistas: totalEspecialistas,
      agendamentos_criados_hoje: agendamentosHoje,
      consultas: {
        DISPONIVEL: statusConsultas['DISPONIVEL'] || 0,
        RESERVADO: statusConsultas['RESERVADO'] || 0,
        CONCLUIDO: statusConsultas['CONCLUIDO'] || 0,
        CANCELADO: statusConsultas['CANCELADO'] || 0,
      }
    };

    return NextResponse.json(estatisticasFormatadas);

  } catch (error) {
    console.error("Erro ao carregar estatísticas:", error);
    return NextResponse.json(
      { message: "Erro interno ao gerar dashboard" }, 
      { status: 500 }
    );
  }
}