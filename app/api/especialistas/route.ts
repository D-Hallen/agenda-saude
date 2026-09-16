import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const nome = searchParams.get("nome");
    const requisicaoSimples = searchParams.get("simples") === "true";
    const userRole = req.headers.get("x-user-role");
    const especialidade = searchParams.get("especialidade");

    const whereClause : any = {};
    if (especialidade) {
      whereClause.especialidade = especialidade;
    }
    if (nome) {
      whereClause.usuario = {
        nome: {
          contains: nome,
          mode: 'insensitive', // 'joao' encontra 'João' ou 'JOAO'
        },
      };
    }
    const forcarSimples = userRole === "PACIENTE" || requisicaoSimples;

    if (forcarSimples) {
      const especialistasSimplificados = await prisma.especialista.findMany({
      where: whereClause,
      include: {
        // Traz os dados básicos do usuário, omitindo a senha por segurança
        usuario: {
          select: { nome: true}
        }
      }
    });

      return NextResponse.json({especialistas : especialistasSimplificados}, { status: 200 });
    }

    const especialistas = await prisma.especialista.findMany({
      where: whereClause,
      include: {
        // Traz os dados básicos do usuário, omitindo a senha por segurança
        usuario: {
          select: { nome: true, cpf: true, telefone: true, sexo: true, data_nascimento: true }
        }
      }
    });

    return NextResponse.json({ especialistas }, { status: 200 });
  } catch (error) {
    console.error("Erro ao buscar especialistas:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}