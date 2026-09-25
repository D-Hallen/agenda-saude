import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jwtVerify } from "jose";
import { getSecret } from "@/lib/auth-util";
import { retornaIdRole } from "@/services/usuario";

export async function GET(req: NextRequest) {
  try {
    // 1. Extrair o cookie HttpOnly que o navegador enviou automaticamente
    const cookie = req.cookies.get("auth_token");

    if (!cookie?.value) {
      return NextResponse.json(
        { message: "Não autorizado: Token não fornecido" },
        { status: 401 }
      );
    }

    // 2. Verificar a assinatura e validade do Token JWT
    const { payload } = await jwtVerify(cookie.value, getSecret());
    
    // O ID do usuário foi salvo no campo "sub" durante o login/registro
    const userId = payload.sub as string;

    // 3. Buscar o usuário e seus relacionamentos atrelados (Polimorfismo)
    const user = await prisma.usuario.findUnique({
      where: { id_usuario: userId },
      select: {
        nome: true,
        id_usuario: true,
        sexo: true,

        paciente: { select: { id_paciente: true, cartao_sus: true } },
        especialista: { select: { id_especialista: true, especialidade: true } },
        administrador: { select: { id_administrador: true } }
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    let tipo_usuario = "PACIENTE";
    let roleId = user.paciente?.id_paciente || null;

    if (user.especialista) {
      tipo_usuario = "ESPECIALISTA";
      roleId = user.especialista.id_especialista;
    }
    else if (user.administrador) {
      tipo_usuario = "ADMINISTRADOR";
      roleId = user.administrador.id_administrador
    }

    const { 
      paciente,
      especialista,
      administrador, 
      ...userCleanData 
    } = user;

    // Retorna os dados limpos
    return NextResponse.json({
      user: {
        ...userCleanData,
        tipo_usuario,
        roleId
      },
    });

  } catch (error) {
    console.error("Erro ao validar sessão (/me):", error);
    
    // Erros do 'jose' geralmente caem aqui (Token Expirado ou Assinatura Inválida)
    return NextResponse.json(
      { message: "Sessão inválida ou expirada" },
      { status: 401 }
    );
  }
}