import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'


function getSecretEdge(): Uint8Array {
  const secret = process.env.HASH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('HASH_SECRET ausente ou inválido no ambiente')
  }
  return new TextEncoder().encode(secret)
}

// Rotas Públicas
const publicRoutes = ['/login', '/register']

export async function proxy(req: NextRequest) {

  const { pathname } = req.nextUrl

  // Permite acesso livre às rotas públicas
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }
  const authHeader = req.headers.get('authorization');
  if (
    process.env.NODE_ENV === 'development' &&
    authHeader === 'Bearer DEV_TOKEN_MESTRE_123'
  ) {
    
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-user-id', 'COLE_AQUI_UM_UUID_REAL_DO_BANCO'); 
    requestHeaders.set('x-user-role', 'ADMIN'); 

    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  // Busca o cookie do login
  const token = req.cookies.get('auth_token')?.value

  // Se não existir cookie, envia para o /login
  if (!token) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Valida Token JWT
  try {
    const { payload } = await jwtVerify(token, getSecretEdge());

    const userId = payload.sub as string;
    const userRole = payload.role as string;

    if (pathname.startsWith('/api/administradores') || pathname.startsWith('/api/estatisticas') && userRole !== 'ADMINISTRADOR') {
      return NextResponse.json({ message: 'Acesso Negado: Permissão necessária Insuficiente' }, { status: 403 });
    }

    if (pathname.startsWith('/api/especialistas') && userRole !== 'ESPECIALISTA' && userRole !== 'ADMINISTRADOR') {
      return NextResponse.json({ message: 'Acesso Negado: Permissão necessária Insuficiente' }, { status: 403 });
    }

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-user-id', userId);
    requestHeaders.set('x-user-role', userRole)
    
    // Token válido
    return NextResponse.next( {
      req: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    console.error('Falha de autenticação no Middleware:', error)
    
    // Se o token inválido, limpa o cookie e redireciona
    const response = NextResponse.redirect(new URL('/login', req.url))
    response.cookies.delete('auth_token')
    return response
  }
}

// Matcher
export const config = {
  matcher: [
    /*
     * Roda o middleware em todas as rotas, EXCETO:
     * - api/auth 
     * - _next/static 
     * - _next/image 
     * - favicon.ico 
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
}