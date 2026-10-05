import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const nome = searchParams.get("nome");

    const whereClause: { usuario?: { nome: { contains: string; mode: "insensitive" } } } = {};
    if (nome) {
      whereClause.usuario = {
        nome: {
          contains: nome,
          mode: 'insensitive', // 'joao' encontra 'João' ou 'JOAO'
        },
      };
    }
    const administradores = await prisma.administrador.findMany({
      where: whereClause,
      include: {
        usuario: {
          select: { nome: true, cpf: true, telefone: true }
        }
      }
    });

    return NextResponse.json({ administradores });
  } catch (error) {
    console.error("Erro ao buscar administradores:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}