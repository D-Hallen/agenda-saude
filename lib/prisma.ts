// lib/prisma.ts
import { PrismaClient } from '@prisma/client' // Ou o caminho customizado do seu gerador, se houver
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// 1. Cria a conexão usando o Driver Adapter do Postgres
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
})

// 2. Repassa o adapter para o client
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter, // <-- O Prisma 7 EXIGE que a conexão seja feita pelo adapter
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma