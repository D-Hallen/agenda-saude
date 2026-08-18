import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Sexo, Conselho, CargoAdmin } from "@prisma/client";

// Regex para datas no formato YYYY-MM-DD
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

// 1. Esquema de Validação para a tabela base Usuario
const baseUsuarioSchema = z.object({
  nome: z.string().min(3, "O nome deve ter no mínimo 3 caracteres").trim(),
  sexo: z.enum(Object.values(Sexo) as [Sexo, ...Sexo[]], {
    errorMap: () => ({ message: "Sexo inválido" }),
  }),
  cpf: z.string().transform((val) => val.replace(/\D/g, "")).refine((val) => val.length === 11, "CPF deve conter 11 dígitos"),
  cep: z.string().transform((val) => val.replace(/\D/g, "")).refine((val) => val.length === 8, "CEP deve conter 8 dígitos"),
  rua: z.string().min(1, "Rua é obrigatória").trim(),
  bairro: z.string().min(1, "Bairro é obrigatório").trim(),
  cidade: z.string().min(1, "Cidade é obrigatória").trim(),
  numero: z.string().min(1, "Número é obrigatório").trim(),
  data_nascimento: z.string().refine((val) => dateRegex.test(val), "Data de nascimento deve estar no formato YYYY-MM-DD"),
  telefone: z.string().transform((val) => val.replace(/\D/g, "")).optional(),
  senha: z.string().min(8, "A senha deve conter no mínimo 8 caracteres"),
});

// 2. Esquemas específicos para cada Papel
const pacienteSchema = z.object({
  tipo_usuario: z.literal("PACIENTE"),
  cartao_sus: z.string().transform((val) => val.replace(/\D/g, "")).refine((val) => val.length === 15, "Cartão SUS deve conter 15 dígitos"),
});

const especialistaSchema = z.object({
  tipo_usuario: z.literal("ESPECIALISTA"),
  conselho: z.enum(Object.values(Conselho) as [Conselho, ...Conselho[]], {
    errorMap: () => ({ message: "Conselho inválido" }),
  }),
  numero_registro: z.string().min(1, "Número de registro é obrigatório").trim(),
  especialidade: z.string().min(2, "Especialidade é obrigatória").trim(),
});

const administradorSchema = z.object({
  tipo_usuario: z.literal("ADMINISTRADOR"),
  cargo: z.enum(Object.values(CargoAdmin) as [CargoAdmin, ...CargoAdmin[]], {
    errorMap: () => ({ message: "Cargo inválido" }),
  }),
});

// 3. Schema discriminado unindo todas as possibilidades
const registerSchema = z.intersection(
  baseUsuarioSchema,
  z.discriminatedUnion("tipo_usuario", [
    pacienteSchema,
    especialistaSchema,
    administradorSchema,
  ])
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validação inicial do payload
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: "Dados de cadastro inválidos", errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Verificar se o CPF já está em uso
    const existingUser = await prisma.usuario.findFirst({
      where: { cpf: data.cpf },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Não foi possível concluir o cadastro com os dados informados." },
        { status: 409 }
      );
    }

    // Hash da senha com alto fator de custo (12 rounds)
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(data.senha, saltRounds);

    // Data de nascimento tipada
    const birthDate = new Date(data.data_nascimento);

    // Execução Atômica usando Transaction
    const newUsuario = await prisma.$transaction(async (tx) => {
      // 1. Criação do Usuário Base
      const usuario = await tx.usuario.create({
        data: {
          nome: data.nome,
          sexo: data.sexo,
          cpf: data.cpf,
          cep: data.cep,
          rua: data.rua,
          bairro: data.bairro,
          cidade: data.cidade,
          numero: data.numero,
          data_nascimento: birthDate,
          telefone: data.telefone,
          senha: hashedPassword,
        },
      });

      // 2. Criação condicional do perfil específico
      if (data.tipo_usuario === "PACIENTE") {
        await tx.paciente.create({
          data: {
            cartao_sus: data.cartao_sus,
            id_usuario: usuario.id_usuario,
          },
        });
      } else if (data.tipo_usuario === "ESPECIALISTA") {
        await tx.especialista.create({
          data: {
            conselho: data.conselho,
            numero_registro: data.numero_registro,
            especialidade: data.especialidade,
            id_usuario: usuario.id_usuario,
          },
        });
      } else if (data.tipo_usuario === "ADMINISTRADOR") {
        await tx.administrador.create({
          data: {
            cargo: data.cargo,
            id_usuario: usuario.id_usuario,
          },
        });
      }

      return usuario;
    });

    // Retorno seguro sem expor o hash da senha
    return NextResponse.json(
      {
        message: "Usuário cadastrado com sucesso",
        usuario: {
          id_usuario: newUsuario.id_usuario,
          nome: newUsuario.nome,
          cpf: newUsuario.cpf,
          tipo_usuario: data.tipo_usuario,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro no cadastro de usuário:", error);

    // Trata violações de chave única no Prisma (P2002) sem vazar detalhes internos
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { message: "Um ou mais dados informados (ex: Cartão SUS ou Número de Registro) já estão em uso no sistema." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Erro interno no servidor" },
      { status: 500 }
    );
  }
}