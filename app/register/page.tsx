import {RegisterForm} from "@/components/auth/register-form";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Registro de Paciente — AgendaUBS',
  description: 'Crie sua conta de paciente para acessar o sistema de agendamento da Unidade Básica de Saúde.',
}
export default function RegisterPage(){
    return (
        <div className="md:w-full lg:*:w-1/2 flex min-h-dvh flex-col items-center justify-center px-4 py-10">
            <div className="mb-6 items-center w-full lg:w-1/3 gap-2 text-center bg-primary border border-primary/50 rounded-lg">
                <h1 className="text-2xl font-semibold text-primary-foreground leading-tight tracking-tighter sm:text-3xl">
                    Crie sua conta
                </h1>
            </div>
            <section
            aria-labelledby="titulo-acesso"
            className="rounded-2xl border border-border w-full lg:mx-5 bg-card p-6 shadow-sm sm:p-8"
          >
            <RegisterForm />
          </section>
        </div>
    )
}