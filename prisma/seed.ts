import 'dotenv/config'; // Garante que o script consiga ler a sua variável DATABASE_URL do arquivo .env
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
    const senhaHash = await bcrypt.hash('Abcdef123!', 12)

    const admin = await prisma.usuario.upsert({
        where: { cpf: '12345678901' },
        update: {senha: senhaHash}, // Se o admin já existir, não faz nada
        create: {
            nome: 'Administrador do Sistema',
            cpf: '12345678901',
            senha: senhaHash, // Substitua pela variável senhaHash
            sexo: 'MASCULINO',
            cidade: 'Divinópolis',
            bairro: 'Centro',
            cep: '35500010',
            rua: '21 de Abril',
            numero: '600',
            data_nascimento: '2026-01-01T01:01:00Z',
            telefone: '3799999999',
            administrador: {
                create: {
                    cargo: 'COORDENADOR'
                }
            }
        },
    })

    console.log('Seed executado com sucesso! Administrador garantido:', admin.cpf);
}

main()
    .then(async () => {
        await prisma.$disconnect();
        await pool.end(); // No Prisma v7, também precisamos encerrar o pool de conexões do 'pg'
    })
    .catch(async (e) => {
        console.error('Erro ao executar o seed:', e);
        await prisma.$disconnect();
        await pool.end();
        process.exit(1);
    });