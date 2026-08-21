import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createAgendamentoSchema = z.object({
  id_agenda: z.uuid("ID da agenda inválido"),
  id_paciente: z.uuid("ID do paciente inválido"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = createAgendamentoSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
          { message: "Dados inválidos", errors: validation.error.flatten().fieldErrors },
          { status: 400 }
      );
    }

    const { id_agenda, id_paciente } = validation.data;

    // Execução Atômica para evitar Double Booking
    const resultado = await prisma.$transaction(async (tx: any) => {
      // 1. Busca o horário e verifica se REALMENTE está disponível
      const agenda = await tx.agenda.findUnique({
        where: { id_agenda },
      });

      if (!agenda) {
        throw new Error("Horário não encontrado");
      }

      if (agenda.status !== "DISPONIVEL") {
        throw new Error("Este horário já não está mais disponível");
      }

      // 2. Atualiza o status do horário para RESERVADO
      await tx.agenda.update({
        where: { id_agenda },
        data: { status: "RESERVADO" },
      });

      // 3. Cria o vínculo do agendamento com o paciente
      const novoAgendamento = await tx.agendamento.create({
        data: {
          id_agenda,
          id_paciente,
        },
        include: {
          agenda: {
            include: { especialista: { include: { usuario: true } } }
          }
        }
      });

      return novoAgendamento;
    });

    return NextResponse.json(
      { message: "Agendamento realizado com sucesso", agendamento: resultado },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("Erro ao criar agendamento:", error);
    
    // Captura os erros que disparamos dentro da transaction
    if (error.message === "Este horário já não está mais disponível" || error.message === "Horário não encontrado") {
      return NextResponse.json({ message: error.message }, { status: 409 });
    }

    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    // Busca a URL para ver se tem parâmetros de filtro (ex: ?id_paciente=123)
    const { searchParams } = new URL(req.url);
    const id_paciente = searchParams.get("id_paciente");
    const id_especialista = searchParams.get("id_especialista");

    // Monta o filtro dinamicamente
    const whereClause: any = {};
    if (id_paciente) whereClause.id_paciente = id_paciente;
    if (id_especialista) whereClause.agenda = { id_especialista };

    const agendamentos = await prisma.agendamento.findMany({
      where: whereClause,
      include: {
        paciente: {
          include: { usuario: { select: { nome: true, cpf: true } } }
        },
        agenda: {
          include: {
            especialista: {
              include: { usuario: { select: { nome: true, especialidade: true } } }
            }
          }
        }
      },
      orderBy: {
        agenda: { data_hora: 'asc' } // Ordena do mais próximo para o mais distante
      }
    });

    return NextResponse.json({ agendamentos });

  } catch (error) {
    console.error("Erro ao buscar agendamentos:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

