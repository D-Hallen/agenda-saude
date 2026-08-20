import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateAgendaSchema = z.object({
  status: z.enum(["DISPONIVEL", "RESERVADO", "CANCELADO", "CONCLUIDO"]).optional(),
  id_paciente: z.string().uuid("ID de paciente inválido").optional().nullable(),
});

// PATCH: Atualizar status, vincular paciente ou cancelar agendamento
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validation = updateAgendaSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Dados inválidos", errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const agendaExiste = await prisma.agenda.findUnique({
      where: { id_agenda: id },
    });

    if (!agendaExiste) {
      return NextResponse.json({ message: "Horário de agenda não encontrado" }, { status: 404 });
    }

    const agendaAtualizada = await prisma.agenda.update({
      where: { id_agenda: id },
      data: validation.data,
    });

    return NextResponse.json({
      message: "Agenda atualizada com sucesso",
      agenda: agendaAtualizada,
    });
  } catch (error) {
    console.error("Erro ao atualizar agenda:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.agenda.delete({
      where: { id_agenda: id },
    });

    return NextResponse.json({ message: "Horário removido da agenda com sucesso" });
  } catch (error) {
    console.error("Erro ao deletar agenda:", error);
    return NextResponse.json({ message: "Erro ao remover horário da agenda" }, { status: 500 });
  }
}