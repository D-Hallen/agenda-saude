'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react'

import { maskCPF, maskCEP, onlyDigits, maskCartaoSus, maskPhone } from '@/lib/masks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'
import { Select } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { buscarEndereco } from '@/lib/busca-cep';
import { validSenha } from '@/lib/valid-senha';
import { FieldLabel } from '@base-ui/react/field';

const Sexo = [
    'MASCULINO',
    'FEMININO',
    'OUTRO'
]

const formatDate = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${day}/${month}/${year}`
}

export function RegisterForm() {
  const router = useRouter()

  const [formData, setFormData] = React.useState({
    nome: '',
    sexo: '',
    cpf: '',
    cep: '',
    rua: '',
    bairro: '',
    cidade: '',
    numero: '',
    data_nascimento: '',
    telefone: '',
    senha: '',
    cartao_sus: ''
  })

  const [showSenha, setShowSenha] = React.useState(false)
  const [showConfirmSenha, setShowConfirmSenha] = React.useState(false)
  const [erro, setErro] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const [confirmSenha, setConfirmSenha] = React.useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }))
  }
  // Busca informações de endereço com base no CEP informado
  const handleCepBlur = async () => {
    const cep = onlyDigits(formData.cep)
    if (cep.length === 8) {
      setLoading(true)
      const endereco = await buscarEndereco(cep);
      setLoading(false)
      if (endereco) {
        setFormData((prevData) => ({ 
            ...prevData, 
            rua: endereco.logradouro, 
            bairro: endereco.bairro, 
            cidade: endereco.localidade 
        }))
      } else{
        alert('CEP não encontrado. Por favor, verifique o CEP informado.');
      }
    }
  }

  const handleDataNascimentoChange = (date: Date | undefined) => {
    if (date) {
      const formattedDate = date.toISOString().split('T')[0] // Formata para YYYY-MM-DD
      setFormData((prevData) => ({
        ...prevData,
        data_nascimento: formattedDate
      }))
    }
  }

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)

    if (onlyDigits(formData.cpf).length !== 11) {
      setErro('Informe um CPF válido com 11 dígitos.')
      return
    }
    if (!validSenha(formData.senha)) {
      setErro('Informe uma senha válida.')
      return
    }


    
    router.push('/login')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 ">
      <Field id="nome" label="Nome" required>
        {(fieldProps) => (
            <Input 
                {...fieldProps}
                inputMode="text"
                autoComplete="name"
                placeholder="Digite seu nome completo"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
            />
        )}

      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field id="cpf" label="CPF" required hint="Digite apenas os números do seu CPF.">
            {(fieldProps) => (
            <Input
                {...fieldProps}
                inputMode="numeric"
                placeholder="000.000.000-00"
                name="cpf"

                value={formData.cpf}
                onChange={(e) => setFormData((prevData) => ({ ...prevData, cpf: maskCPF(e.target.value) }))}
            />
            )}
        </Field>
        <Field id="sexo" label="Sexo" required>
            {(p) => (
                <Select {...p} defaultValue="">
                <option value="" disabled>
                    Selecione o sexo
                </option>
                {Sexo.map((e) => (
                    <option key={e} value={e}>
                    {e}
                    </option>
                ))}
                </Select>
            )}
        </Field>
            <Field id="data_nascimento" label="Data de Nascimento" required>
                {(fieldProps) => (
                    <Popover>
                        <PopoverTrigger
                            render={
                            <Button
                                variant="outline"
                                data-empty={!formData.data_nascimento}
                                className="justify-start text-left font-normal text-md h-11 data-[empty=true]:text-muted-foreground"
                            />
                            }
                        >
                            {formData.data_nascimento ? formatDate(new Date(formData.data_nascimento)) : <span>Escolha uma data</span>}
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar 
                                mode="single" 
                                onSelect={handleDataNascimentoChange}
                                captionLayout="dropdown" />
                        </PopoverContent>
                    </Popover>
                )}
            </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="telefone" label="Telefone">
            {(fieldProps) => (
                <Input
                    {...fieldProps}
                    inputMode="numeric"
                    placeholder="(00) 00000-0000"
                    name="telefone"
                    value={formData.telefone}
                    onChange={(e) => setFormData((prevData) => ({ ...prevData, telefone: maskPhone(e.target.value) }))}
                />
            )}
        </Field>
        <Field id="cartao_sus" label="Cartão Nacional de Saúde (CNS)">
            {(fieldProps) => (
                <Input
                    {...fieldProps}
                    inputMode="numeric"
                    placeholder="000 0000 0000 0000"
                    name="cartao_sus"
                    value={formData.cartao_sus}
                    onChange={(e) => setFormData((prevData) => ({ ...prevData, cartao_sus: maskCartaoSus(e.target.value) }))}
                />
            )}

            </Field>
      </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="cep" label="CEP" required>
                {(fieldProps) => (
                <Input
                    {...fieldProps}
                    inputMode="numeric"
                    placeholder="00000-000"
                    name="cep"
                    value={formData.cep}
                    onChange={(e) => setFormData((prevData) => ({ ...prevData, cep: maskCEP(e.target.value) }))}
                    onBlur={handleCepBlur}
                />
                )}
                </Field>
            {loading && (
                    <div className="flex items-center justify-center">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <p>Carregando...</p>
                    </div>
                )}
            <Field id="cidade" label="Cidade" required>
                {(fieldProps) => (
                    <Input
                        {...fieldProps}
                        inputMode="text"
                        placeholder="Digite o nome da cidade"
                        name="cidade"
                        value={formData.cidade}
                        onChange={handleChange}
                    />
                )}
            </Field>
            <Field id="bairro" label="Bairro" required>
                {(fieldProps) => (
                    <Input
                        {...fieldProps}
                        inputMode="text"
                        placeholder="Digite o nome do bairro"
                        name="bairro"
                        value={formData.bairro}
                        onChange={handleChange}
                    />
                )}
            </Field>
            <Field id="rua" label="Rua" required className="sm:col-span-2">
                {(fieldProps) => (
                <Input
                    {...fieldProps}
                    inputMode="text"
                    placeholder="Digite o nome da rua"
                    name="rua"
                    value={formData.rua}
                    onChange={handleChange}
                />
            )}
            </Field>
            <Field id="numero" label="Número" required className="sm:col-span-1">
                {(fieldProps) => (
                    <Input
                        {...fieldProps}
                        inputMode="text"
                        placeholder="Digite o número"
                        name="numero"
                        value={formData.numero}
                        onChange={handleChange}
                    />
                )}
            </Field>
        </div>
                    
        <Field id="senha" label="Senha" required>
        {(fieldProps) => (
          <div className="relative">
            <Input
              {...fieldProps}
              type={showSenha ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              className="pr-11"
              value={formData.senha}
              onChange={(e) => setFormData((prevData) => ({ ...prevData, senha: e.target.value }))}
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
      
      <Field id="confirm-senha" label="Confirmar Senha" required>
        {(fieldProps) => (
          <div className="relative">
            <Input
              {...fieldProps}
              type={showConfirmSenha ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Digite sua senha novamente"
              className="pr-11"
              value={confirmSenha}
              onChange={(e) => setConfirmSenha(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowConfirmSenha((v) => !v)}
              aria-label={showConfirmSenha ? 'Ocultar senha' : 'Mostrar senha'}
              aria-pressed={showConfirmSenha}
              className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
            >
              {showConfirmSenha ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        )}
      </Field>

      {erro && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}


      <Button type="submit" size="lg" className="h-11 w-full text-base">
        <LogIn className="size-5" />
        Cadastrar
      </Button>

    </form>
  )
}
