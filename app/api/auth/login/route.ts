import {NextRequest, NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {bcrypt} from "bcryptjs";
import {SignJWT} from "jose";
import {getSecret} from "@/lib/auth-util";
import fs from 'node:fs'

// /login

let cachedSecret: Uint8Array | null = null;

export function getSecret(): Uint8Array {
    if (cachedSecret) return cachedSecret;
    // 1. Tenta ler direto da variável de ambiente (.env)
    let secret = process.env.HASH_SECRET

    // 2. Se não existir no .env, tenta ler do caminho padrão de secrets do Docker
    if (!secret && fs.existsSync('/run/secrets/hash_secret')) {
    try {
        secret = fs.readFileSync('/run/secrets/hash_secret', 'utf8').trim()
    } catch (error) {
        console.error('Erro ao ler arquivo Docker', error)
    }
    }

    if (!secret || secret.length < 32) {
    throw new Error('Erro: Chave Inválida')
    }

    cachedSecret = new TextEncoder().encode(secret);
    return cachedSecret;
}

let tipo_usuario = "PACIENTE";
if (user.administrador) tipo_usuario = "ADMINISTRADOR";
if (user.especialista) tipo_usuario = "ESPECIALISTA";

export async function genToken(user: {id: string;}, role: string): Promise<string> {
    return await new SignJWT({sub: user.id, role: role })
    .setProtectedHeader({alg: "HS256"})
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

export async function POST(req: NextRequest ){
    try{
        const{cpf, password} = await req.json()

        const user = await prisma.Usuario.findUnique({where: {cpf}});

        if (!user){
            return NextResponse.json({message: "Credenciais Inválidas"}, {status: 401});
        }

        const ok = await bcrypt.compare(password, user.senha);

        if (!ok){
            return NextResponse.json ({message: "Credenciais Inválidas"}, {status: 401});
        }

        const token = await genToken({ id: user.id });

        // return NextResponse.json({token, user:{id: user.id, cpf: user.cpf}})
        
        const response = NextResponse.json({
            message: "Login realizado com sucesso",
            user: { id: user.id, cpf: user.cpf },
        });

        response.cookies.set({
            name: "auth_token",
            value: token,
            httpOnly: true, // Impede acesso via JavaScript (Proteção contra XSS)
            secure: process.env.NODE_ENV === "production", // Requer HTTPS em produção
            sameSite: "lax", // Proteção contra CSRF
            path: "/",
            maxAge: 60 * 60 * 8, // 8 horas
            });
        return response;
        
    } catch (error){
        console.error("Erro durante login de usuário:", error);
        return NextResponse.json({message:"500 - Erro no Servidor"}, {status: 500});
    }
}