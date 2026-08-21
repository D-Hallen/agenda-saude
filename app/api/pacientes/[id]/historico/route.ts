// app/api/pacientes/[id]/historico/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // id_paciente

    // Buscamos todos os agendamentos que pertencem a este paciente
    const historico = await prisma.agendamento.findMany({
      where: {
        id_paciente: id,
      },
      // Ordena decrescente pela data do agendamento (o mais recente aparece primeiro)
      orderBy: {
        data_solicitacao: "desc", 
      },
      include: {
        // Trazemos as anotações médicas
        prontuario: true, 
        
        // Trazemos os dados do horário e de qual médico atendeu
        agenda: {
          include: {
            especialista: {
              include: {
                // Buscamos o nome do médico na tabela de usuários
                usuario: {
                  select: { nome: true },
                },
              },
            },
          },
        },
      },
    });

    // Se o front-end precisar mapear isso de forma mais limpa, 
    // podemos formatar a resposta antes de enviar
    const timelineFormatada = historico.map((item: any) => ({
      id_agendamento: item.id_agendamento,
      data_solicitacao: item.data_solicitacao,
      
      // Dados da consulta
      status_consulta: item.agenda.status,
      medico_responsavel: item.agenda.especialista.usuario.nome,
      especialidade: item.agenda.especialista.especialidade,
      
      // Dados do Prontuário (se existir)
      teve_atendimento: !!item.prontuario,
      analise_clinica: item.prontuario?.analise || null,
      resultados: item.prontuario?.resultados || null,
    }));

    return NextResponse.json({ 
      pacienteId: id,
      total_consultas: historico.length,
      historico: timelineFormatada 
    });

  } catch (error) {
    console.error("Erro ao buscar histórico do paciente:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}