// app/api/agendas/disponibilidade/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const medico = searchParams.get("medico");
    const mes = searchParams.get("mes");
    const ano = searchParams.get("ano");

    if (!medico || !mes || !ano) {
      return NextResponse.json(
        { message: "Parâmetros 'medico', 'mes' e 'ano' são obrigatórios." },
        { status: 400 }
      );
    }

    const mesInt = parseInt(mes, 10);
    const anoInt = parseInt(ano, 10);

    // O JavaScript usa meses de 0 (Janeiro) a 11 (Dezembro).
    // Definimos o primeiro dia do mês atual e o primeiro dia do próximo mês
    const dataInicial = new Date(anoInt, mesInt - 1, 1);
    const dataFinal = new Date(anoInt, mesInt, 1); 

    // Busca apenas horários livres do médico dentro desse intervalo
    const horariosLivres = await prisma.agenda.findMany({
      where: {
        id_especialista: medico,
        status: "DISPONIVEL", // Filtramos apenas o que interessa
        data_hora: {
          gte: dataInicial, // Maior ou igual ao 1º dia do mês
          lt: dataFinal,    // Menor que o 1º dia do mês seguinte
        },
      },
      select: {
        data_hora: true, // Só precisamos saber a data/hora
      },
      orderBy: {
        data_hora: "asc",
      },
    });

    // Agrupa os horários por dia. 
    // Exemplo do que isso gera: { "2026-08-21": 3, "2026-08-22": 1 }
    const diasAgrupados: Record<string, number> = {};

    horariosLivres.forEach((slot) => {
      // Extrai apenas a parte da data (YYYY-MM-DD), ignorando a hora
      // Nota: getISOString converte para UTC. 
      const diaString = slot.data_hora.toISOString().split("T")[0];
      
      if (!diasAgrupados[diaString]) {
        diasAgrupados[diaString] = 0;
      }
      diasAgrupados[diaString]++; // Conta +1 vaga para esse dia
    });

    // Formata para um Array, que é muito mais fácil de mapear no React
    const disponibilidade = Object.keys(diasAgrupados).map((dia) => ({
      data: dia,
      vagas_livres: diasAgrupados[dia],
    }));

    return NextResponse.json({ 
      mes: mesInt,
      ano: anoInt,
      total_vagas_mes: horariosLivres.length,
      disponibilidade 
    });

  } catch (error) {
    console.error("Erro ao buscar disponibilidade:", error);
    return NextResponse.json({ message: "Erro interno no servidor" }, { status: 500 });
  }
}