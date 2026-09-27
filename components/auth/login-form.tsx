'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

import { maskCPF, onlyDigits } from '@/lib/masks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'

export function LoginForm() {
  const router = useRouter()
  const { login } = useAuth()
  const [cpf, setCpf] = React.useState('')
  const [senha, setSenha] = React.useState('')
  const [showSenha, setShowSenha] = React.useState(false)
  const [erro, setErro] = React.useState<string | null>(null)
  const [cooldown, setCooldown] = React.useState(0)


  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    setLoading(true)

    if (onlyDigits(cpf).length !== 11) {
      setErro('Informe um CPF válido com 11 dígitos.')
      setLoading(false)
      return
    }
    if (senha.length < 1) {
      setErro('Informe sua senha para continuar.')
      setLoading(false)
      return
    }
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({ cpf: onlyDigits(cpf), password: senha }),
      })

      const data = await response.json()

      if (response.status === 429) {
        const retryAfterHeader = response.headers.get('Retry-After')
        const tempoEspera = retryAfterHeader ? parseInt(retryAfterHeader, 10) : 30

        setCooldown(tempoEspera * 60)
        setErro(`Bloqueado por excesso de tentativas. Aguarde ${tempoEspera} minutos.`)
        return
      }

      if (!response.ok) {
        setErro(data.message || 'Ocorreu um erro ao tentar fazer login.')
        return
      }

      // Se você implementou a Context API, chame a função de atualizar os dados aqui (opcional)
      login(data.user)
      console.log("Logado!")
      router.push('/painel')

    } catch (error) {
      setErro('Ocorreu um erro de conexão. Tente novamente em alguns segundos.')
    } finally {
      setLoading(false)
    }
  }


  function handleRegister(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault()
    router.push('/register')
  }

  const [loading, setLoading] = React.useState(false)
  const botaoDesativado = loading || cooldown > 0

  React.useEffect(() => {
    if (cooldown <= 0) return

    const interval = setInterval(() => {
      setCooldown((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [cooldown])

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

      <Button type="submit" size="lg" disabled={botaoDesativado} className="h-11 w-full text-base">
        <LogIn className="size-5" />
        {cooldown > 0
          ? `Aguarde (${cooldown}s)`
          : loading
            ? 'Autenticando...'
            : 'Entrar'}
      </Button>
      <div>
        <p className="text-sm text-muted-foreground py-1 text-center">
          Não possui uma conta? Registre-se agora
        </p>
        <Button type="button" size="lg" className="h-11 w-full text-base" onClick={handleRegister}>
          Registrar
          {loading ?? (<div> <Loader2 className="mr-2 h-4 w-4 animate-spin" /></div>)}
        </Button>
      </div>
    </form>
  )
}
