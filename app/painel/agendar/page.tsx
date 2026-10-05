'use client'

import { Suspense } from 'react'
import { AgendamentoForm } from "@/components/painel/forms/agendamento-form";
import { useSearchParams } from 'next/navigation'

export default function AgendarPage() {
  return (
    <Suspense fallback={<div className="px-4 py-8 text-center text-muted-foreground">Carregando formulário...</div>}>
      <AgendarConteudo />
    </Suspense>
  )
}

function AgendarConteudo() {
  const searchParams = useSearchParams()
  const especialistaIdUrl = searchParams.get('especialista')
  const agendaIdUrl = searchParams.get('agenda')
  
  return (
    <div className="md:w-full lg:*:w-1/2 flex flex-col items-center justify-center px-4 py-2">
      <div className="mb-6 items-center w-full lg:w-1/3 gap-2 text-center bg-primary border border-primary/50 rounded-lg">
        <h1 className="text-2xl font-semibold text-primary-foreground leading-tight tracking-tighter sm:text-3xl">
          Agende uma consulta
        </h1>
      </div>
      <section
        aria-labelledby="titulo-acesso"
        className="rounded-2xl border border-border w-full lg:mx-5 bg-card p-6 shadow-sm sm:p-8"
      >
        <AgendamentoForm 
        agendaIdUrl={agendaIdUrl}
        especialistaIdUrl={especialistaIdUrl}
        />
      </section>
    </div>
  )
}