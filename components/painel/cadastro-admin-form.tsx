'use client'

import * as React from 'react'

import { maskCPF, maskPhone } from '@/lib/masks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Field } from '@/components/ui/field'

const permissoes = [
  { id: 'perm-pacientes', label: 'Gerenciar pacientes', desc: 'Cadastrar e editar pacientes.' },
  { id: 'perm-especialistas', label: 'Gerenciar especialistas', desc: 'Cadastrar e editar profissionais.' },
  { id: 'perm-agenda', label: 'Gerenciar agenda', desc: 'Abrir e remanejar horários.' },
  { id: 'perm-relatorios', label: 'Ver relatórios', desc: 'Acessar indicadores da unidade.' },
]

export function CadastroAdminForm({ onSuccess }: { onSuccess?: () => void }) {
  const [cpf, setCpf] = React.useState('')
  const [telefone, setTelefone] = React.useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field id="adm-nome" label="Nome completo" required>
        {(p) => <Input {...p} autoComplete="name" placeholder="Nome do administrador" />}
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="adm-cpf" label="CPF" required>
          {(p) => (
            <Input
              {...p}
              inputMode="numeric"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(maskCPF(e.target.value))}
            />
          )}
        </Field>
        <Field id="adm-cargo" label="Cargo na UBS" required>
          {(p) => (
            <Select {...p} defaultValue="">
              <option value="" disabled>
                Selecione o cargo
              </option>
              <option value="Coordenador(a)">Coordenador(a) da unidade</option>
              <option value="Recepção">Recepção / Acolhimento</option>
              <option value="Gestor(a)">Gestor(a) de saúde</option>
              <option value="TI">Suporte de TI</option>
            </Select>
          )}
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="adm-telefone" label="Telefone" required>
          {(p) => (
            <Input
              {...p}
              type="tel"
              placeholder="(00) 00000-0000"
              value={telefone}
              onChange={(e) => setTelefone(maskPhone(e.target.value))}
            />
          )}
        </Field>
        <Field id="adm-email" label="E-mail institucional" required>
          {(p) => <Input {...p} type="email" placeholder="nome@ubs.gov.br" />}
        </Field>
      </div>

      <fieldset className="flex flex-col gap-2 rounded-lg border border-border p-4">
        <legend className="px-1 text-sm font-medium text-foreground">Permissões de acesso</legend>
        <div className="flex flex-col gap-2">
          {permissoes.map((perm) => (
            <label
              key={perm.id}
              htmlFor={perm.id}
              className="flex cursor-pointer items-start gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
            >
              <input
                id={perm.id}
                name="permissoes"
                type="checkbox"
                value={perm.label}
                className="mt-0.5 size-5 shrink-0 rounded border-input text-primary accent-primary focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
              />
              <span className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{perm.label}</span>
                <span className="text-xs text-muted-foreground">{perm.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-2 flex justify-end">
        <Button type="submit" size="lg" className="h-11">
          Cadastrar administrador
        </Button>
      </div>
    </form>
  )
}
