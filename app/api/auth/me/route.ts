import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jwtVerify } from "jose";
import { getSecret } from "@/lib/auth-util";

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

    // 4. Segurança: Remover a senha do objeto antes de enviar para o cliente
    const { senha, ...userWithoutPassword } = user;

    // 5. Facilidade pro Front-end: Determinar explicitamente qual é o perfil do usuário
    let tipo_usuario = "DESCONHECIDO";
    if (user.paciente) tipo_usuario = "PACIENTE";
    else if (user.especialista) tipo_usuario = "ESPECIALISTA";
    else if (user.administrador) tipo_usuario = "ADMINISTRADOR";

    // Retorna os dados limpos
    return NextResponse.json({
      user: {
        ...userWithoutPassword,
        tipo_usuario,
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