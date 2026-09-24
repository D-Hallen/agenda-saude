'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Stethoscope,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { CadastroPacienteForm } from '@/components/painel/forms/cadastro-paciente-form'
import { CadastroEspecialistaForm } from '@/components/painel/forms/cadastro-especialista-form'

import {useAuth} from '@/contexts/AuthContext'
import { CadastroAdministradorForm } from '@/components/painel/forms/cadastro-administrador-form';

type Fluxo = 'paciente' | 'especialista' | 'administrador' | null

const cards = [
  {
    id: 'paciente' as const,
    titulo: 'Cadastrar Paciente',
    descricao: 'Registre dados de identificação e contato de um novo paciente.',
    icon: Users,
  },
  {
    id: 'especialista' as const,
    titulo: 'Cadastrar Especialista',
    descricao: 'Adicione profissionais com registro no conselho e especialidade.',
    icon: Stethoscope,
  },
  {
    id: 'administrador' as const,
    titulo: 'Cadastrar Administrador',
    descricao: 'Defina cargo na UBS e permissões de acesso ao sistema.',
    icon: UserCog,
  },
]

const stats = [
  { label: 'Pacientes ativos', valor: '1.284' },
  { label: 'Especialistas', valor: '37' },
  { label: 'Consultas hoje', valor: '92' },
  { label: 'Administradores', valor: '6' },
]

export default function PainelPage() {
  const [fluxo, setFluxo] = React.useState<Fluxo>(null)
  const [confirmacao, setConfirmacao] = React.useState<string | null>(null)
  const {user, isLoading} = useAuth()

  function concluir(mensagem: string) {
    setFluxo(null)
    setConfirmacao(mensagem)
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Bem-vind{user?.sexo === 'FEMININO' ? 'a' : 'o'}, {user?.nome || 'Usuário'}
        </h1>
        <p className="mt-1 text-muted-foreground text-pretty">
          Escolha um cadastro para começar ou consulte os números da unidade.
        </p>
      </section>

      {/* Confirmação de ação */}
      {confirmacao && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground"
        >
          <CheckCircle2 className="size-5 shrink-0 text-primary" aria-hidden="true" />
          {confirmacao}
        </div>
      )}

      {/* Acesso à agenda */}
      <section aria-label="Agenda de consultas">
        <Link
          href="/painel/agendamentos"
          className="group flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarDays className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="font-semibold text-foreground">Agenda de consultas</h2>
              <p className="text-sm text-muted-foreground text-pretty">
                Consulte o calendário com atendimentos e horários vagos, filtre por especialista e
                alterne entre visão mensal e semanal.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground sm:self-auto">
            Abrir agenda
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      </section>

      {/* Indicadores */}
      <section aria-label="Resumo da unidade">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <li
              key={s.label}
              className="rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <p className="text-2xl font-semibold text-foreground">{s.valor}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{s.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Fluxos de cadastro */}
      <section aria-labelledby="titulo-cadastros">
        <h2 id="titulo-cadastros" className="mb-3 text-lg font-semibold text-foreground">
          Novos cadastros
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <card.icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <h3 className="font-semibold text-foreground">{card.titulo}</h3>
                <p className="text-sm text-muted-foreground text-pretty">{card.descricao}</p>
              </div>
              <Button
                size="lg"
                className="h-11 justify-center"
                onClick={() => {
                  setConfirmacao(null)
                  setFluxo(card.id)
                }}
              >
                <UserPlus className="size-5" />
                Novo cadastro
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Modais de cadastro */}
      <Modal
        open={fluxo === 'paciente'}
        onClose={() => setFluxo(null)}
        title="Cadastro de Paciente"
        description="Preencha os dados de identificação e contato."
      >
        <CadastroPacienteForm onSuccess={() => concluir('Paciente cadastrado com sucesso.')}
        onClose={() => setFluxo(null)} />
      </Modal>

      <Modal
        open={fluxo === 'especialista'}
        onClose={() => setFluxo(null)}
        title="Cadastro de Especialista"
        description="Informe registro no conselho e especialidade."
      >
        <CadastroEspecialistaForm
          onSuccess={() => concluir('Especialista cadastrado com sucesso.')}
          onClose={() => setFluxo(null)}
        />
      </Modal>

      <Modal
        open={fluxo === 'administrador'}
        onClose={() => setFluxo(null)}
        title="Cadastro de Administrador"
        description="Defina cargo e permissões de acesso."
      >
        <CadastroAdministradorForm onClose={() => setFluxo(null)} onSuccess={() => concluir('Administrador cadastrado com sucesso.')} />
      </Modal>
    </div>
  )
}
