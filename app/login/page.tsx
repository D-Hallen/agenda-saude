import type { Metadata } from 'next'
import { HeartPulse, ShieldCheck } from 'lucide-react'

import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Acesso ao Sistema — AgendaUBS',
  description: 'Entre com CPF e senha para acessar o painel da Unidade Básica de Saúde.',
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background grid grid-cols-1 md:grid-cols-2">
      <div className="md:flex min-h-screen w-full bg-primary bg-cover bg-center p-10 justify-center items-center flex flex-row space-x-6">
        <HeartPulse className="size-14 text-white" aria-hidden="true" />
        <p className="text-white text-center mt-0 font-bold text-2xl">Facilitando o acesso a saúde de qualidade</p>
      </div>
      <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          {/* Marca / cabeçalho */}
          <div className="mb-8 flex flex-col items-center text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <HeartPulse className="size-7" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground text-balance">
              CronoMed
            </h1>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Sistema de Agendamento da Atenção Básica
            </p>
          </div>

          {/* Cartão de login */}
          <section
            aria-labelledby="titulo-acesso"
            className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
          >
            <h2 id="titulo-acesso" className="sr-only">
              Formulário de acesso
            </h2>
            <LoginForm />
          </section>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Ambiente oficial. Seus dados são protegidos.
          </p>
        </div>
      </main>
    </div>
  )
}
