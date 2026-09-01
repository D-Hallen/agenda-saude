import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const cartao_sus = searchParams.get("cartao_sus");
    const nome = searchParams.get("nome");

    const whereClause = {};
    if (cartao_sus) {
      whereClause.cartao_sus = { contains: cartao_sus, mode: "insensitive" };
    }
    if (nome) {
      whereClause.usuario = {
        nome: {
          contains: nome,
          mode: 'insensitive', // 'joao' encontra 'João' ou 'JOAO'
        },
      };
    }

    const pacientes = await prisma.paciente.findMany({
      where: whereClause,
      include: {
        usuario: {
          select: { nome: true, cpf: true, telefone: true, sexo: true, data_nascimento: true }
        }
      }
    });

    return NextResponse.json({ pacientes });
  } catch (error) {
    console.error("Erro ao buscar pacientes:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}