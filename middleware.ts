import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

// Função adaptada para a Edge Runtime (sem node:fs)
function getSecretEdge(): Uint8Array {
  const secret = process.env.HASH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('HASH_SECRET ausente ou inválido no ambiente Edge')
  }
  return new TextEncoder().encode(secret)
}

// Define as rotas que não exigem login (Rotas Públicas)
const publicRoutes = ['/login', '/register']

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // 1. Permite acesso livre às rotas públicas
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // 2. Busca o cookie HttpOnly que criamos no login
  const token = req.cookies.get('auth_token')?.value

  // 3. Se não existir cookie, redireciona para o /login
  if (!token) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // 4. Valida a assinatura e a validade do Token JWT
  try {
    await jwtVerify(token, getSecretEdge())
    
    // Token válido! Permite que a requisição siga seu fluxo normal
    return NextResponse.next()
  } catch (error) {
    console.error('Falha de autenticação no Middleware:', error)
    
    // Se o token for falso ou estiver expirado, limpa o cookie e redireciona
    const response = NextResponse.redirect(new URL('/login', req.url))
    response.cookies.delete('auth_token')
    return response
  }
}

// 5. Configura o "Matcher" para dizer ao Next.js ONDE executar este middleware
export const config = {
  matcher: [
    /*
     * Roda o middleware em todas as rotas, EXCETO:
     * - api/auth (onde estão as rotas de login/registro)
     * - _next/static (arquivos estáticos do framework)
     * - _next/image (imagens otimizadas)
     * - favicon.ico (ícone do site)
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
}