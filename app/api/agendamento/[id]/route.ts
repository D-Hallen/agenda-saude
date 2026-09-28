// app/api/agendamentos/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const loggedInUserId = req.headers.get("x-user-id");
    const loggedInUserRole = req.headers.get("x-user-role");

    if (!loggedInUserId || !loggedInUserRole) {
      return NextResponse.json({ message: "Usuário não autenticado" }, { status: 401 });
    }



    const agendamento = await prisma.agendamento.findUnique({
      where: { id_agendamento: id },
      include: {
        paciente: true,
        agenda: {
          include: {
            especialista: {
              include: {
                usuario: { select: { nome: true, id_usuario: true } }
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

    if (loggedInUserRole === "PACIENTE" && agendamento?.paciente.id_usuario !== loggedInUserId) {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 });
    }

    if (loggedInUserRole === "ESPECIALISTA" && agendamento?.agenda.especialista.id_usuario !== loggedInUserId) {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 });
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

    const loggedInUserId = req.headers.get("x-user-id");
    const loggedInUserRole = req.headers.get("x-user-role");

    if (!loggedInUserId || !loggedInUserRole) {
      return NextResponse.json({ message: "Usuário não autenticado" }, { status: 401 });
    }

    // Transação para garantir que a vaga só seja liberada se o agendamento for cancelado
    await prisma.$transaction(async (tx: any) => {
      const agendamento = await tx.agendamento.findUnique({
        where: { id_agendamento: id },
        include: {
          paciente: true,
          agenda: {
            include: {
              especialista: {
                include: {
                  usuario: { select: { nome: true, id_usuario: true } }
                }
              }
            }
          }
        }
      });

      if (!agendamento) {
        throw new Error("404");
      }
      //Paciente só pode apagar sua própria consulta
      if (loggedInUserRole === "PACIENTE" && agendamento?.paciente.id_usuario !== loggedInUserId) {
        throw new Error("403");
      }
      //Especialista só pode apagar consulta de sua própria agenda
      if (loggedInUserRole === "ESPECIALISTA" && agendamento?.agenda.especialista.id_usuario !== loggedInUserId) {
        throw new Error("403");
      }

      // Libera Agenda
      await tx.agenda.update({
        where: { id_agenda: agendamento.id_agenda },
        data: { status: "DISPONIVEL" },
      });

      // Deleta Agendamento
      await tx.agendamento.delete({
        where: { id_agendamento: id },
      });
    });

    return NextResponse.json({ message: "Agendamento cancelado e horário liberado com sucesso" }, { status: 200 });
  } catch (error: any) {
    console.error("Erro ao cancelar agendamento:", error);
    if (error.message === "404") {
      return NextResponse.json({ message: "Agendamento não encontrado" }, { status: 404 });
    }
    if (error.message === "403") {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 });
    }
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }) {
  try {

    const { id } = await params;
    console.log(id)

    const agendamento = await prisma.agendamento.findUnique({
      where: { id_agendamento: id },
      include: { agenda: true }
    })

    if (!agendamento) {
      return NextResponse.json({ erro: "Agendamento não encontrado." }, { status: 404 })
    }

    const agora = new Date()
    const dataConsulta = new Date(agendamento.agenda.data_hora)

    const diffEmMilissegundos = dataConsulta.getTime() - agora.getTime()
    const diffEmHoras = diffEmMilissegundos / (1000 * 60 * 60)

    if (diffEmHoras < 24) {
      return NextResponse.json(
        { erro: "Cancelamentos só são permitidos com no mínimo 24 horas de antecedência." },
        { status: 400 } // Bad Request
      )
    }

    const agendaAtualizada = await prisma.agenda.update({
      where: {
        id_agenda: agendamento.id_agenda
      },
      data: {
        status: 'CANCELADO'
      }
    })

    return NextResponse.json({
      sucesso: true,
      mensagem: "Consulta cancelada com sucesso.",
      agenda: agendaAtualizada
    }, { status: 200 })

  } catch (error) {
    console.error("Erro ao cancelar agendamento:", error)
    return NextResponse.json(
      { erro: "Erro interno ao processar o cancelamento." },
      { status: 500 }
    )
  }
}