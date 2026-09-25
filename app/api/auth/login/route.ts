import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SignJWT } from "jose";
import { getSecret } from "@/lib/auth-util";
import fs from 'node:fs'
import bcrypt from 'bcryptjs'
import { z } from "zod";
import { retornaIdRole } from "@/services/usuario";

// /login

let cachedSecret: Uint8Array | null = null;

const loginSchema = z.object({
    cpf: z.string().transform(val => val.replace(/\D/g, "")),
    password: z.string().min(1, "A senha é obrigatória"),
});


export async function genToken(user: { id: string; }, role: string): Promise<string> {
    return await new SignJWT({ sub: user.id, role: role })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("8h")
        .sign(getSecret());
}

export async function POST(req: NextRequest) {
    try {
        const validation = loginSchema.safeParse(await req.json());
        if (!validation.success) {
            return NextResponse.json({ message: "Dados inválidos" }, { status: 400 });
        }

        const { cpf, password } = validation.data;

        const user = await prisma.usuario.findUnique({
            where: { cpf },
            include: {
                paciente: true,
                especialista: true,
                administrador: true,
            }
        });

        if (!user) {
            return NextResponse.json({ message: "Credenciais Inválidas" }, { status: 401 });
        }


        if (user.bloqueado_ate && user.bloqueado_ate > new Date()) {
            const minutosRestantes = Math.ceil((user.bloqueado_ate.getTime() - new Date().getTime()) / 60000);
            return NextResponse.json(
                { message: `Conta bloqueada por excesso de tentativas. Tente novamente em ${minutosRestantes} minuto(s).` },
                {
                    status: 429,
                    headers: {
                        'Retry-After': String(minutosRestantes) // O front-end consegue ler este valor!
                    }
                } // 429 = Too Many Requests,
            );
        }
        const ok = await bcrypt.compare(password, user.senha);

        if (!ok) {
            const nTentativas = user.tentativas_login ? user.tentativas_login + 1 : 1;
            const bloqueadoAte = nTentativas >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null; // Bloqueia por 15 minutos após 5 tentativas

            await prisma.usuario.update({
                where: { id_usuario: user.id_usuario },
                data: {
                    tentativas_login: nTentativas,
                    bloqueado_ate: bloqueadoAte,
                },
            })
            return NextResponse.json({ message: "Credenciais Inválidas" }, { status: 401 });
        }

        // Resetar tentativas de login após sucesso
        if (user.tentativas_login > 0 || user.bloqueado_ate) {
            await prisma.usuario.update({
                where: { id_usuario: user.id_usuario },
                data: {
                    tentativas_login: 0,
                    bloqueado_ate: null,
                },
            });
        }

        let tipo_usuario = "PACIENTE";
        if (user.administrador) tipo_usuario = "ADMINISTRADOR";
        if (user.especialista) tipo_usuario = "ESPECIALISTA";

        const token = await genToken({ id: user.id_usuario }, tipo_usuario);

        let roleId = null;
        if (tipo_usuario === 'PACIENTE' && user.paciente) {
            roleId = user.paciente.id_paciente;
        } else if (tipo_usuario === 'ESPECIALISTA' && user.especialista) {
            roleId = user.especialista.id_especialista;
        } else if (tipo_usuario === 'ADMINISTRADOR' && user.administrador) {
            roleId = user.administrador.id_administrador;
        }
        const response = NextResponse.json({
            message: "Login realizado com sucesso",
            user: {
                id: user.id_usuario,
                cpf: user.cpf,
                nome: user.nome,
                tipo_usuario,
                roleId
            },
        });

        response.cookies.set({
            name: "auth_token",
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax", // Proteção contra CSRF
            path: "/",
            maxAge: 60 * 60 * 8, // 8 horas
        });
        return response;

    } catch (error) {
        console.error("Erro durante login de usuário:", error);
        return NextResponse.json({ message: "500 - Erro no Servidor" }, { status: 500 });
    }
}