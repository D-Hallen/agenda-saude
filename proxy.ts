import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'
import fs from "node:fs";


function getSecretEdge(): Uint8Array {
  // const secret = process.env.HASH_SECRET
  let secret: string | undefined = undefined;


  if (fs.existsSync("/run/secrets/hash_secret")) {
    try {
      secret = fs.readFileSync("/run/secrets/hash_secret", "utf8").trim();
    } catch (error) {
      console.error("Erro ao ler secret do Docker:", error);
    }
  }

  if (!secret) {
    secret = process.env.HASH_SECRET;
  }

  // console.log("SEGREDO: ",secret)
  if (!secret || secret.length < 32) {
    throw new Error('HASH_SECRET ausente ou inválido no ambiente')
  }
  return new TextEncoder().encode(secret)
}

// Rotas Públicas
const publicRoutes = ['/login', '/register']

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  const isApiRoute = pathname.startsWith('/api')

  const authHeader = req.headers.get('authorization');
  if (
    process.env.NODE_ENV === 'development' &&
    authHeader === 'Bearer DEV_TOKEN_MESTRE_123'
  ) {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-user-id', 'COLE_AQUI_UM_UUID_REAL_DO_BANCO');
    requestHeaders.set('x-user-role', 'ADMIN');
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const token = req.cookies.get('auth_token')?.value
  // console.log ("PATH:", req.nextUrl.pathname, "| TOKEN:", req.cookies.get('auth_token')?.value) 
  if (token && publicRoutes.includes(pathname)) {
    try {
      await jwtVerify(token, getSecretEdge());
      return NextResponse.redirect(new URL('/painel', req.url));
    } catch (e) {
    }
  }

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // 2. CORREÇÃO: Respostas diferentes para API e Telas Visuais
  if (!token) {
    if (isApiRoute) {
      return NextResponse.json({ message: "Não autorizado" }, { status: 401 })
    }
    return NextResponse.redirect(new URL('/login', req.url))
  }

  try {
    const { payload } = await jwtVerify(token, getSecretEdge());

    const userId = payload.sub as string;
    const userRole = payload.role as string;

    // 3. CORREÇÃO: Inclusão dos parênteses para isolar as condições "OU"
    if (
      (pathname.startsWith('/api/administradores') || pathname.startsWith('/api/estatisticas'))
      && userRole !== 'ADMINISTRADOR'
    ) {
      return NextResponse.json({ message: 'Acesso Negado: Permissão Insuficiente' }, { status: 403 });
    }

    if (pathname.startsWith('/api/especialistas')) {
      if (userRole === 'PACIENTE') {
        if (req.method !== 'GET') {
          return NextResponse.json(
            { message: 'Acesso Negado: Pacientes não podem alterar especialistas' },
            { status: 403 }
          );
        }
      } else if (userRole !== 'ESPECIALISTA' && userRole !== 'ADMINISTRADOR') {
        return NextResponse.json(
          { message: 'Acesso Negado: Permissão Insuficiente' },
          { status: 403 }
        );
      }
    }

    if (userRole === "PACIENTE" || !userRole) {
      if (pathname.startsWith('/painel/especialistas') || pathname.startsWith('/painel/administradores')) {
        return NextResponse.redirect(new URL('/painel', req.url))
      }
      if (pathname.startsWith('/api/agendas') || pathname.startsWith('/api/prontuarios')) {
        if (req.method !== 'GET') {
          return NextResponse.json(
            { message: 'Acesso Negado: Pacientes não podem cadastrar essas informações' },
            { status: 403 }
          );
        }
      }
    }
    if (userRole === "ESPECIALISTA") {
      if (pathname.startsWith('/painel/administradores')) {
        return NextResponse.redirect(new URL('/painel', req.url))
      }
    }

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-user-id', userId);
    requestHeaders.set('x-user-role', userRole);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

  } catch (error) {
    console.error('Falha de autenticação no Middleware:', error)

    // Se o token expirar durante o uso:
    if (isApiRoute) {
      const response = NextResponse.json({ message: "Sessão expirada" }, { status: 401 })
      response.cookies.delete('auth_token')
      return response
    }

    const response = NextResponse.redirect(new URL('/login', req.url))
    response.cookies.delete('auth_token')
    return response
  }
}

export const config = {
  matcher: [
    '/((?!api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
}