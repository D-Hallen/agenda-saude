import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateAdminSchema = z.object({
  cargoAdmin: z.enum(["COORDENADOR", "RECEPCAO", "GESTOR", "TI"]).optional(),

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
    const validation = updateAdminSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: "Dados inválidos", errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }

    console.log(validation.data)
    const {cargoAdmin, ...dadosUsuario } = validation.data;

    const adminAtualizado = await prisma.administrador.update({
      where: { id_administrador: id },
      data: {
        cargoAdmin: cargoAdmin,
        usuario: {
          update: dadosUsuario,
        },
      },
      include: { usuario: { 
          select: { 
            nome: true,
            telefone: true,
            cpf: true,
            cep: true,
            rua: true,
            bairro: true,
            cidade: true,
            numero: true,
          } 
        } },
    });

    return NextResponse.json({ message: "Administrador atualizado", administrador: adminAtualizado });
  } catch (error) {
    console.error("Erro ao atualizar administrador:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const userId = body.userId; 
    const admin = await prisma.administrador.findUnique({ where: { id_administrador: id } });
    if (!admin) return NextResponse.json({ message: "Administrador não encontrado" }, { status: 404 });

    if(userId == admin.id_usuario){
      return NextResponse.json({message: "Erro: O Usuário não pode se deletar"}, {status: 400})
    }

    await prisma.usuario.delete({ where: { id_usuario: admin.id_usuario } });

    return NextResponse.json({ message: "Administrador removido com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir administrador:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const admin = await prisma.administrador.findUnique({
      where: { id_administrador: id },
      include: {
        usuario: {
          select: {
            nome: true,
            telefone: true,
            cpf: true,
            cep: true,
            rua: true,
            bairro: true,
            cidade: true,
            numero: true,
            sexo: true,
            data_nascimento: true,
          },
        },
      },
    });

    if (!admin) return NextResponse.json({ message: "Administrador não encontrado" }, { status: 404 });

    return NextResponse.json({ administrador: admin });
  } catch (error) {
    console.error("Erro ao buscar administrador:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}