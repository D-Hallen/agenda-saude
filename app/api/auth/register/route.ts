// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Sexo, Conselho, CargoAdmin } from "@prisma/client";


const sexoEnum = Object.values(Sexo) as [Sexo, ...Sexo[]];
const conselhoEnum = Object.values(Conselho) as [Conselho, ...Conselho[]];
const cargoAdminEnum = Object.values(CargoAdmin) as [CargoAdmin, ...CargoAdmin[]];

const registerSchema = z.object({
  // Dados Base
  nome: z.string().min(3, "O nome deve ter no mínimo 3 caracteres").trim(),
  sexo: z.enum(sexoEnum),
  cpf: z.string().transform((val) => val.replace(/\D/g, "")).refine((val) => val.length === 11, "CPF deve conter 11 dígitos"),
  cep: z.string().transform((val) => val.replace(/\D/g, "")).refine((val) => val.length === 8, "CEP deve conter 8 dígitos"),
  rua: z.string().min(1, "Rua é obrigatória").trim(),
  bairro: z.string().min(1, "Bairro é obrigatório").trim(),
  cidade: z.string().min(1, "Cidade é obrigatória").trim(),
  numero: z.string().min(1, "Número é obrigatório").trim(),

  // Correção: Mantendo a coerção nativa para evitar "Invalid Date"
  data_nascimento: z.coerce.date({
    error: "Data de nascimento inválida ou não informada.",
  }),
  telefone: z.string().transform((val) => val.replace(/\D/g, "")).optional(),
  senha: z.string().min(8, "A senha deve conter no mínimo 8 caracteres"),

  // Campos Específicos Opcionais
  cartao_sus: z.string().optional(),
  conselho: z.enum(conselhoEnum).optional(),
  numero_registro: z.string().optional(),
  especialidade: z.string().optional(),
  cargo: z.enum(cargoAdminEnum).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Validação de Formato
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: "Dados de cadastro inválidos", errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = validation.data;

    // 2. Inferência de Papel (Segurança Anti-Fraude)
    let tipo_usuario: "PACIENTE" | "ESPECIALISTA" | "ADMINISTRADOR" | null = null;
    let cartaoSusLimpo = data.cartao_sus ? data.cartao_sus.replace(/\D/g, "") : null;

    // Deduzimos quem é o usuário com base no que ele enviou
    if (cartaoSusLimpo && cartaoSusLimpo.length === 15) {
      tipo_usuario = "PACIENTE";
    } if (data.conselho && data.numero_registro && data.especialidade) {
      tipo_usuario = "ESPECIALISTA";
    } else if (data.cargo) {
      tipo_usuario = "ADMINISTRADOR";
    }

    // Se ele não enviou campos suficientes para fechar um perfil, bloqueamos
    if (!tipo_usuario) {
      return NextResponse.json(
        { message: "Não foi possível identificar o perfil. Envie o Cartão SUS válido, os dados do Especialista ou o Cargo de Admin." },
        { status: 400 }
      );
    }

    // 3. Verificação de Duplicidade
    const existingUser = await prisma.usuario.findFirst({
      where: { cpf: data.cpf },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "O CPF informado já está cadastrado no sistema." },
        { status: 409 }
      );
    }

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(data.senha, saltRounds);

    // 4. Execução Atômica
    const newUsuario = await prisma.$transaction(async (tx: any) => {
      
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
          data_nascimento: data.data_nascimento, // Usando a data validada e convertida pelo Zod
          telefone: data.telefone,
          senha: hashedPassword,
        },
      });

      // Criação dinâmica da tabela filha garantindo a tipagem
      if (tipo_usuario === "PACIENTE") {
        await tx.paciente.create({
          data: {
            cartao_sus: cartaoSusLimpo as string,
            id_usuario: usuario.id_usuario,
          },
        });
      } else if (tipo_usuario === "ESPECIALISTA") {
        await tx.especialista.create({
          data: {
            conselho: data.conselho as Conselho,
            numero_registro: data.numero_registro as string,
            especialidade: data.especialidade as string,
            id_usuario: usuario.id_usuario,
          },
        });
      } else if (tipo_usuario === "ADMINISTRADOR") {
        await tx.administrador.create({
          data: {
            cargo: data.cargo as CargoAdmin,
            id_usuario: usuario.id_usuario,
          },
        });
      }

      return usuario;
    });

    return NextResponse.json(
      {
        message: "Usuário cadastrado com sucesso",
        usuario: {
          id_usuario: newUsuario.id_usuario,
          nome: newUsuario.nome,
          cpf: newUsuario.cpf,
          tipo_usuario, // Informamos o tipo que deduzimos
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro no cadastro de usuário:", error);

    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { message: "Um ou mais dados informados já estão em uso no sistema." },
        { status: 409 }
      );
    }

    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}