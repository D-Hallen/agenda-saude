import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const updatePacienteSchema = z.object({
  cartao_sus: z.string().optional(),
  
  nome: z.string().optional(),
  telefone: z.string().optional(),
  cep: z.string().optional(),
  rua: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  numero: z.string().optional(),
  sexo: z.enum(["MASCULINO", "FEMININO", "OUTRO"]).optional(),
  data_nascimento: z.string().optional(),
  senha: z.string().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const paciente = await prisma.paciente.findUnique({
      where: { id_paciente: id },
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

    if (!paciente) return NextResponse.json({ message: "Paciente não encontrado" }, { status: 404 });

    return NextResponse.json({ paciente });
  } catch (error) {
    console.error("Erro ao buscar paciente:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validation = updatePacienteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: "Dados inválidos", errors: validation.error.flatten().fieldErrors }, { status: 400 });
    }
    const saltRounds = 12;
    if (validation.data.senha) {
      const hashedPassword = await bcrypt.hash(validation.data.senha, saltRounds);
      validation.data.senha = hashedPassword;
    }
    const { cartao_sus, ...dadosUsuario  } = validation.data;

    const pacienteAtualizado = await prisma.paciente.update({
      where: { id_paciente: id },
      data: {
        ...(cartao_sus && { cartao_sus }),
        usuario: {
          update: dadosUsuario,
        },
      },
      include: { usuario: { 
          select: { 
            nome: true,
            telefone: true,
            cep: true,
            rua: true,
            bairro: true,
            cidade: true,
            numero: true,
            sexo: true,
            data_nascimento: true,
          } 
        } },
    });

    return NextResponse.json({ message: "Paciente atualizado", paciente: pacienteAtualizado });
  } catch (error) {
    console.error("Erro ao atualizar paciente:", error);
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

    const pac = await prisma.paciente.findUnique({ where: { id_paciente: id } });
    if (!pac) return NextResponse.json({ message: "Paciente não encontrado" }, { status: 404 });
    if(userId == pac.id_usuario){
      return NextResponse.json({message: "Erro: O Usuário não pode se deletar"}, {status: 400})
    }

    await prisma.usuario.delete({ where: { id_usuario: pac.id_usuario } });

    return NextResponse.json({ message: "Paciente e seu usuário associado foram removidos" });
  } catch (error) {
    console.error("Erro ao excluir paciente:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}