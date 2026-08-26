'use client'

import * as React from 'react'

import { maskCEP, maskCPF, maskPhone } from '@/lib/masks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'

export function CadastroPacienteForm({ onSuccess }: { onSuccess?: () => void }) {
  const [cpf, setCpf] = React.useState('')
  const [telefone, setTelefone] = React.useState('')
  const [cep, setCep] = React.useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field id="pac-nome" label="Nome completo" required>
        {(p) => <Input {...p} autoComplete="name" placeholder="Nome do paciente" />}
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="pac-nascimento" label="Data de nascimento" required>
          {(p) => <Input {...p} type="date" />}
        </Field>
        <Field id="pac-cpf" label="CPF" required>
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
      </div>

      <Field id="pac-sus" label="Cartão Nacional de Saúde (CNS)">
        {(p) => (
          <Input
           {...p} 
           inputMode="numeric" 
           placeholder="000 0000 0000 0000" 
          />
        )}
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="pac-telefone" label="Telefone" required>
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
        <Field id="pac-email" label="E-mail" hint="Para lembretes de consulta.">
          {(p) => <Input {...p} type="email" placeholder="nome@email.com" />}
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[8rem_1fr]">
        <Field id="pac-cep" label="CEP" required>
          {(p) => (
            <Input
              {...p}
              inputMode="numeric"
              placeholder="00000-000"
              value={cep}
              onChange={(e) => setCep(maskCEP(e.target.value))}
            />
          )}
        </Field>
        <Field id="pac-endereco" label="Endereço" required>
          {(p) => <Input {...p} placeholder="Rua, número e bairro" />}
        </Field>
      </div>

      <FormActions submitLabel="Cadastrar paciente" />
    </form>
  )
}

function FormActions({ submitLabel }: { submitLabel: string }) {
  return (
    <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <Button type="submit" size="lg" className="h-11">
        {submitLabel}
      </Button>
    </div>
  )
}
