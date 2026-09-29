import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// Validamos se recebemos o ID do especialista e um array com pelo menos 1 data válida
const createAgendaSchema = z.object({
  id_especialista: z.uuid("ID do especialista inválido"),
  horarios: z.array(
    z.coerce.date({
      error: "Data e hora inválidas. Use o padrão ISO 8601.",
    })
  ).min(1, "É necessário enviar pelo menos um horário para abrir a agenda."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = createAgendaSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Dados inválidos", errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { id_especialista, horarios } = validation.data;

    // 1. Opcional mas recomendado: Verificar se o especialista realmente existe
    const especialistaExiste = await prisma.especialista.findUnique({
      where: { id_especialista },
    });

    if (!especialistaExiste) {
      return NextResponse.json(
        { message: "Especialista não encontrado no sistema" },
        { status: 404 }
      );
    }

    // 2. Mapeia o array de datas para o formato que a tabela Agenda espera
    const dadosParaInserir = horarios.map((horario) => ({
      id_especialista,
      data_hora: horario,
    }));

    // 3. Insere todos os horários de uma vez só no banco
    const insercao = await prisma.agenda.createMany({
      data: dadosParaInserir,
    });

    return NextResponse.json(
      {
        message: "Horários disponibilizados com sucesso",
        vagasAbertas: insercao.count // Retorna quantos slots foram criados
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Erro ao criar agenda:", error);
    return NextResponse.json(
      { message: "Erro interno no servidor" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id_especialista = searchParams.get("id_especialista");
    const especialidade = searchParams.get("especialidade");
    const novas = searchParams.get("novas");
    
    // Captura a role para proteção de dados
    const userRole = req.headers.get("x-user-role");

    // Converte o status enviado via query para usar no Prisma, se existir
    const statusParam = searchParams.get("status");
    const statusValido = ["DISPONIVEL", "RESERVADO", "CANCELADO", "CONCLUIDO"].includes(statusParam || "");

    const whereClause: any = {};
    if (id_especialista) whereClause.id_especialista = id_especialista;
    if (statusValido) whereClause.status = statusParam;
    if (especialidade) {
      whereClause.especialista = {
        especialidade: {
          contains: especialidade,
          mode: 'insensitive'
        },
      };
    }

    if (novas) {
      const dataReferencia = new Date();
      dataReferencia.setHours(dataReferencia.getHours() - 3);

      whereClause.data_hora = {
        gte: dataReferencia,
      };
    }

    // 1. Montamos a cláusula Include básica (Segura para todos, incluindo pacientes)
    const includeClause: any = {
      especialista: {
        select: { especialidade: true, usuario: { select: { nome: true } } }
      }
    };

    // 2. Trava de Segurança: Inclui detalhes do paciente apenas se for funcionário
    if (userRole === "ADMINISTRADOR" || userRole === "ESPECIALISTA") {
      includeClause.agendamento = {
        select: {
          id_agendamento: true,
          paciente: {
            select: {
              cartao_sus: true,
              usuario: {
                select: { nome: true }
              }
            }
          }
        }
      };
    }

    // 3. Executa a busca
    const agendas = await prisma.agenda.findMany({
      where: whereClause,
      orderBy: { data_hora: 'asc' },
      include: includeClause
    });

    return NextResponse.json({ agendas });
  } catch (error) {
    console.error("Erro ao buscar agendas:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}