// app/api/prontuarios/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createProntuarioSchema = z.object({
  id_agendamento: z.string().uuid("ID do agendamento inválido"),
  analise: z.string().min(5, "A análise deve ter pelo menos 5 caracteres"),
  resultados: z.string().min(5, "Os resultados devem ter pelo menos 5 caracteres"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = createProntuarioSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: "Dados inválidos", errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const { id_agendamento, analise, resultados } = validation.data;

    // Executa a criação do prontuário e a atualização do status da agenda simultaneamente
    const prontuario = await prisma.$transaction(async (tx) => {
      // 1. Cria o Prontuário
      const novoProntuario = await tx.prontuario.create({
        data: { id_agendamento, analise, resultados },
      });

      // 2. Busca a qual agenda esse agendamento pertence
      const agendamento = await tx.agendamento.findUnique({
        where: { id_agendamento },
        select: { id_agenda: true }
      });

      // 3. Marca a consulta como CONCLUIDO
      if (agendamento) {
        await tx.agenda.update({
          where: { id_agenda: agendamento.id_agenda },
          data: { status: "CONCLUIDO" },
        });
      }

      return novoProntuario;
    });

    return NextResponse.json({ message: "Prontuário salvo e consulta concluída", prontuario }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar prontuário:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}
