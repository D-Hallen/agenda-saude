'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, LogIn } from 'lucide-react'

import { maskCPF, onlyDigits } from '@/lib/masks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'

export function LoginForm() {
  const router = useRouter()
  const [cpf, setCpf] = React.useState('')
  const [senha, setSenha] = React.useState('')
  const [showSenha, setShowSenha] = React.useState(false)
  const [erro, setErro] = React.useState<string | null>(null)

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)

    if (onlyDigits(cpf).length !== 11) {
      setErro('Informe um CPF válido com 11 dígitos.')
      return
    }
    if (senha.length < 1) {
      setErro('Informe sua senha para continuar.')
      return
    }

    if (senha.length < 4) {
      setErro('Senha inválida.')
      return
    }

    // Estrutura inicial: navega para o painel administrativo.
    router.push('/painel')
  }

  function handleRegister(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault()
    router.push('/register')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Field id="cpf" label="CPF" required hint="Digite apenas os números do seu CPF.">
        {(fieldProps) => (
          <Input
            {...fieldProps}
            inputMode="numeric"
            autoComplete="username"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(e) => setCpf(maskCPF(e.target.value))}
          />
        )}
      </Field>

      <Field id="senha" label="Senha" required>
        {(fieldProps) => (
          <div className="relative">
            <Input
              {...fieldProps}
              type={showSenha ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              className="pr-11"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowSenha((v) => !v)}
              aria-label={showSenha ? 'Ocultar senha' : 'Mostrar senha'}
              aria-pressed={showSenha}
              className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
            >
              {showSenha ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        )}
      </Field>

      {erro && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}

      {/* <div className="flex items-center justify-between">
        <a
          href="#"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          Esqueci minha senha
        </a>
      </div> */}

      <Button type="submit" size="lg" className="h-11 w-full text-base">
        <LogIn className="size-5" />
        Entrar
      </Button>
      <div>
        <p className="text-sm text-muted-foreground py-1 text-center">
          Não possui uma conta? Registre-se agora
        </p>
        <Button type="button" size="lg" className="h-11 w-full text-base" onClick={handleRegister}>
          Registrar
        </Button>
      </div>
    </form>
  )
}
