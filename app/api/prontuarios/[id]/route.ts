// app/api/prontuarios/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateProntuarioSchema = z.object({
  analise: z.string().optional(),
  resultados: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validation = updateProntuarioSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: "Dados inválidos", errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const prontuario = await prisma.prontuario.update({
      where: { id_prontuario: id },
      data: validation.data,
    });

    return NextResponse.json({ message: "Prontuário atualizado com sucesso", prontuario });
  } catch (error) {
    console.error("Erro ao atualizar prontuário:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}