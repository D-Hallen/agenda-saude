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
      include: {
        paciente: true,
        especialista: true,
        administrador: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Usuário não encontrado" },
        { status: 404 }
      );
    }

    const { 
      senha, 
      tentativas_falhas, 
      bloqueado_ate,    
      ...userCleanData 
    } = user;

    let tipo_usuario = "PACIENTE";
    if (user.especialista) tipo_usuario = "ESPECIALISTA";
    else if (user.administrador) tipo_usuario = "ADMINISTRADOR";

    const idEspecifico = await retornaIdRole(user.id_usuario);

    // Retorna os dados limpos
    return NextResponse.json({
      user: {
        ...userCleanData,
        tipo_usuario,
        roleId: idEspecifico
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