import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userRole = req.headers.get("x-user-role");
    // Se for paciente, ele SÓ VÊ o próprio cadastro, ignorando filtros da URL.
    if (userRole === "PACIENTE") {
      const id_usuario = req.headers.get("x-user-id");
      
      if (!id_usuario) {
        return NextResponse.json({ message: "Usuário não identificado" }, { status: 401 });
      }
      
      const pacientes = await prisma.paciente.findMany({
        // Busca direta pela chave estrangeira id_usuario
        where: { id_usuario: id_usuario },
        include: {
          usuario: {
            select: { nome: true, cpf: true }
          }
        }
      });

      return NextResponse.json({ pacientes }, { status: 200 });
    }

    // ==========================================
    // 2. BLOCO DE PESQUISA (ADMINISTRADOR / ESPECIALISTA)
    // ==========================================
    
    const cartao_sus = searchParams.get("cartao_sus");
    const requisicaoSimples = searchParams.get("simples") === "true";
    const nome = searchParams.get("nome");
    const cpf = searchParams.get("cpf");

    const whereClause: any = {};
    
    // Filtro na tabela Paciente
    if (cartao_sus) {
      whereClause.cartao_sus = { contains: cartao_sus, mode: "insensitive" };
    }

    if (nome || cpf) {
      whereClause.usuario = {}; 
      if (nome) {
        whereClause.usuario.nome = { contains: nome, mode: 'insensitive' };
      }
      if (cpf) {
        whereClause.usuario.cpf = { contains: cpf, mode: 'insensitive' };
      }
    }

    if (requisicaoSimples) {
      const pacientes = await prisma.paciente.findMany({
        where: whereClause,
        include: {
          usuario: {
            select: { nome: true, cpf: true }
          }
        }
      });

      return NextResponse.json({ pacientes }, { status: 200 });
    }

    //Retorno total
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