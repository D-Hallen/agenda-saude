'use client'

import * as React from 'react'

import { maskCPF, maskPhone } from '@/lib/masks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Field } from '@/components/ui/field'

const especialidades = [
  'Clínica Geral',
  'Pediatria',
  'Ginecologia e Obstetrícia',
  'Cardiologia',
  'Dermatologia',
  'Enfermagem',
  'Nutrição',
  'Psicologia',
  'Odontologia',
  'Fisioterapia',
]

export function CadastroEspecialistaForm({ onSuccess }: { onSuccess?: () => void }) {
  const [cpf, setCpf] = React.useState('')
  const [telefone, setTelefone] = React.useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSuccess?.()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field id="esp-nome" label="Nome completo" required>
        {(p) => <Input {...p} autoComplete="name" placeholder="Nome do profissional" />}
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="esp-cpf" label="CPF" required>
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
        <Field id="esp-especialidade" label="Especialidade" required>
          {(p) => (
            <Select {...p} defaultValue="">
              <option value="" disabled>
                Selecione a especialidade
              </option>
              {especialidades.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[10rem_1fr]">
        <Field id="esp-conselho" label="Conselho" required>
          {(p) => (
            <Select {...p} defaultValue="CRM">
              <option value="CRM">CRM</option>
              <option value="COREN">COREN</option>
              <option value="CRO">CRO</option>
              <option value="CRN">CRN</option>
              <option value="CRP">CRP</option>
              <option value="CREFITO">CREFITO</option>
            </Select>
          )}
        </Field>
        <Field id="esp-registro" label="Número do registro" required hint="Inclua a UF, ex.: 123456-SP.">
          {(p) => <Input {...p} placeholder="000000-UF" />}
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="esp-telefone" label="Telefone" required>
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
        <Field id="esp-email" label="E-mail profissional" required>
          {(p) => <Input {...p} type="email" placeholder="nome@ubs.gov.br" />}
        </Field>
      </div>

      <div className="mt-2 flex justify-end">
        <Button type="submit" size="lg" className="h-11">
          Cadastrar especialista
        </Button>
      </div>
    </form>
  )
}
