import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateEspecialistaSchema = z.object({
  especialidade: z.string().optional(),
  numero_registro: z.string().optional(),
  conselho: z.enum(["CRM", "COREN", "CRO", "CRN", "CRP", "CREFITO"]).optional(),
  
  nome: z.string().optional(),
  telefone: z.string().optional(),
  email: z.string().email("E-mail inválido").optional(),
  cep: z.string().optional(),
  rua: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  numero: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validation = updateEspecialistaSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: "Dados inválidos", errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    const { especialidade, numero_registro, conselho, ...dadosUsuario } = validation.data;

    const especialistaAtualizado = await prisma.especialista.update({
      where: { id_especialista: id },
      data: {
        ...(especialidade && { especialidade }),
        ...(numero_registro && { numero_registro }),
        ...(conselho && { conselho }),
        usuario: {
          update: dadosUsuario,
        },
      },
      include: { usuario: { 
          select: { 
            nome: true,
            telefone: true,
            email: true,
            cep: true,
            rua: true,
            bairro: true,
            cidade: true,
            numero: true,
          } 
        } },
    });

    return NextResponse.json({ message: "Especialista atualizado", especialista: especialistaAtualizado });
  } catch (error) {
    console.error("Erro ao atualizar especialista:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Busca o id_usuario para deletar o registro base
    const esp = await prisma.especialista.findUnique({ where: { id_especialista: id } });
    if (!esp) return NextResponse.json({ message: "Especialista não encontrado" }, { status: 404 });

    await prisma.usuario.delete({ where: { id_usuario: esp.id_usuario } });

    return NextResponse.json({ message: "Especialista e seu usuário associado foram removidos" });
  } catch (error) {
    console.error("Erro ao excluir especialista:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}