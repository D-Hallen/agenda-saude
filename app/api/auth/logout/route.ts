import { NextResponse } from "next/server";

export async function POST() {
  // Cria uma resposta de sucesso genérica
  const response = NextResponse.json(
    { message: "Logout realizado com sucesso" },
    { status: 200 }
  );

  response.cookies.delete("auth_token");

  return response;
}