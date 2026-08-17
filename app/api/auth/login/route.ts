import {NextRequest, NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {bcrypt} from "bcryptjs";
import {SignJWT} from "jose";
import fs from 'node:fs'

function getSecret(): Uint8Array {
  // 1. Tenta ler direto da variável de ambiente (.env)
  let secret = process.env.HASH_SECRET

  // 2. Se não existir no .env, tenta ler do caminho padrão de secrets do Docker
  if (!secret && fs.existsSync('/run/secrets/hash_secret')) {
    try {
      secret = fs.readFileSync('/run/secrets/hash_secret', 'utf8').trim()
    } catch (error) {
      console.error('Erro ao ler arquivo de secret do Docker:', error)
    }
  }

  // 3. Se não encontrou em nenhum lugar, lança o erro
  if (!secret) {
    throw new Error('❌ ERRO: HASH_SECRET não foi encontrado nem em process.env nem em /run/secrets/hash_secret')
  }

  if (secret.length < 32) {
    throw new Error('❌ AVISO DE SEGURANÇA: HASH_SECRET precisa ter no mínimo 32 caracteres.')
  }

  return new TextEncoder().encode(secret)
}