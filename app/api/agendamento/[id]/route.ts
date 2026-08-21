// app/api/agendamentos/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const agendamento = await prisma.agendamento.findUnique({
      where: { id_agendamento: id },
      include: {
        paciente: {
          include: {
            usuario: { select: { nome: true, email: true, telefone: true } }
          }
        },
        agenda: {
          include: {
            especialista: {
              include: {
                usuario: { select: { nome: true } }
              }
            }
          }
        },
        prontuario: true, 
      },
    });

    if (!agendamento) {
      return NextResponse.json({ message: "Agendamento não encontrado" }, { status: 404 });
    }

    return NextResponse.json(agendamento, { status: 200 });
  } catch (error) {
    console.error("Erro ao buscar agendamento:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Transação para garantir que a vaga só seja liberada se o agendamento for cancelado
    await prisma.$transaction(async (tx: any) => {
      const agendamento = await tx.agendamento.findUnique({
        where: { id_agendamento: id },
      });

      if (!agendamento) {
        throw new Error("Agendamento não encontrado");
      }

      // 1. Libera o horário na tabela Agenda
      await tx.agenda.update({
        where: { id_agenda: agendamento.id_agenda },
        data: { status: "DISPONIVEL" },
      });

      // 2. Deleta a reserva
      await tx.agendamento.delete({
        where: { id_agendamento: id },
      });
    });

    return NextResponse.json({ message: "Agendamento cancelado e horário liberado com sucesso" }, { status: 200 });
  } catch (error: any) {
    console.error("Erro ao cancelar agendamento:", error);
    if (error.message === "Agendamento não encontrado") {
      return NextResponse.json({ message: error.message }, { status: 404 });
    }
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}