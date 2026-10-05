'use client'

import * as React from 'react'

import { maskCEP, maskCPF, maskPhone, maskRegistro, onlyDigits } from '@/lib/masks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field } from '@/components/ui/field'
import { Eye, EyeOff, Loader2, Save, X } from 'lucide-react';
import { useState } from 'react';
import Fi from 'zod/v4/locales/fi.cjs';
import { buscarEndereco } from '@/lib/busca-cep';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';
import { Calendar } from '../../ui/calendar';
import { validSenha } from '@/lib/valid-senha';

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

const conselho = [
  "CRM",
  "COREN",
  "CRO",
  "CRN",
  "CRP",
  "CREFITO"
]

const Sexo = [
    'MASCULINO',
    'FEMININO',
    'OUTRO'
]

const camposObrigatorios = [
  { key: 'nome', label: 'Nome' },
  { key: 'sexo', label: 'Sexo' },
  { key: 'cpf', label: 'CPF' },
  { key: 'cep', label: 'CEP' },
  { key: 'rua', label: 'Rua' },
  { key: 'bairro', label: 'Bairro' },
  { key: 'cidade', label: 'Cidade' },
  { key: 'numero', label: 'Número' },
  { key: 'data_nascimento', label: 'Data de nascimento' },
  { key: 'senha', label: 'Senha' },
  { key: 'especialidade', label: 'Especialidade' },
  { key: 'conselho', label: 'Conselho' },
  { key: 'numero_registro', label: 'Número do registro' },
]

export function CadastroEspecialistaForm({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) {
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [senhaError, setSenhaError] = useState(false);
  const [showSenha, setShowSenha] = useState(false);

  const [formData, setFormData] = useState({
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

    especialidade: '',
    conselho: '',
    numero_registro: '',
  })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setErro(null)
    console.log(formData)

    const campoVazio = camposObrigatorios.find(({ key }) => {
      const valor = String(formData[key as keyof typeof formData] ?? '').trim()
      return valor === ''
    })

    if (campoVazio) {
      setErro(`O campo "${campoVazio.label}" é obrigatório.`)
      setLoading(false)
      return
    }

    if (onlyDigits(formData.cpf).length !== 11) {
      setErro('Informe um CPF válido com 11 dígitos.')
      setLoading(false)
      return
    } 
    
    if (!validSenha(formData.senha)) {
      setErro('Senha inválida: A senha deve ter pelo menos 8 caracteres, incluindo letras maiúsculas, minúsculas e números.')
      setSenhaError(true)
      setLoading(false)
      return
    } else {
      setSenhaError(false)
    }

    try{
      const response = await fetch ('/api/auth/register',{
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()
      if (!response.ok || data.error) {
        setErro(data.error || 'Ocorreu um erro ao criar especialista.' + (data.message ? ` Detalhes: ${data.message}` : ''))
        return
      }

      alert('Especialista registrado com sucesso!')
      setErro(null)
      onSuccess()
    } catch (error) {
      setErro('Ocorreu um erro ao criar especialista. Tente novamente.' + (error instanceof Error ? ` Detalhes: ${error.message}` : ''))
    } finally {
      setLoading(false)
    }
    console.log('Form data:', formData)
  }
  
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
      } else {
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

  const formatDate = (date: string) => {
    const [ano, mes, dia] = date.split('-')
    return `${dia}/${mes}/${ano}`
  } 

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20">
      {
        loading ? (
          <div className="fixed flex items-center justify-center border rounded-lg p-4 mb-4 bg-muted/80">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <p>Carregando...</p>
          </div>
        ) : (
          <></>
        )
      }
      <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-background p-6 rounded-lg shadow-lg" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
        <div className="flex flex-row justify-between mb-2">
          <div>
            <h1 className="text-primary font-medium text-lg">Cadastrar Especialista</h1>
            <h2 className="text-muted-foreground text-sm">Preencha as informações do especialista conforme desejado</h2>
          </div>
          <Button className={"rounded-full hover:bg-primary/90"}
            size={"icon-lg"}
            onClick={onClose}>
            <X />
          </Button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="esp-nome" label="Nome completo" required className="col-span-2">
              {(p) => 
              <Input
                    {...p}
                    placeholder="Insira seu nome completo"
                    value={formData.nome}
                    onChange={(e) => setFormData((prevData) => ({ ...prevData, nome: e.target.value }))}
                />}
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
                                            {formData.data_nascimento ? formatDate(formData.data_nascimento) : <span>Escolha uma data</span>}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="esp-cpf" label="CPF" required>
              {(p) => (
                <Input
                  {...p}
                  type="text"
                  placeholder="000.000.000-00"
                  value={formData.cpf}
                  onChange={(e) => setFormData((prevData) => ({ ...prevData, cpf: maskCPF(e.target.value) }))}
                />
              )}
            </Field>
            <Field id="esp-telefone" label="Telefone" required>
              {(p) => (
                <Input
                  {...p}
                  type="tel"
                  placeholder="(00) 00000-0000"
                  value={formData.telefone}
                  onChange={(e) => setFormData((prevData) => ({ ...prevData, telefone: maskPhone(e.target.value) }))}
                />
              )}
            </Field>

            <Field id="sexo" label="Sexo" required>
              {(fieldProps) => (
              <Select
                  value={formData.sexo}
                  onValueChange={(value) =>
                  setFormData((prevData) => ({
                      ...prevData,
                      sexo: value ? value : '',
                  }))
                  }
              >
                  <SelectTrigger id="sexo" className="w-full">
                  <SelectValue placeholder="Selecione o sexo" />
                  </SelectTrigger>
                  <SelectContent>
                  {Sexo.map((e) => (
                      <SelectItem key={e} value={e}>
                      {e}
                      </SelectItem>
                  ))}
                  </SelectContent>
              </Select>
              )
          }
          </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="esp-especialidade" label="Especialidade" required>
              {(fieldProps) => (
                <Select
                  value={formData.especialidade}
                  onValueChange={(value) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      especialidade: value ? value : '',
                    }))
                  }
                >
                  <SelectTrigger id="especialidade" className="w-full">
                    <SelectValue placeholder="Selecione a especialidade" />
                  </SelectTrigger>
                  <SelectContent>
                    {especialidades.map((e) => (
                      <SelectItem key={e} value={e}>
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )
              }
            </Field>

            <Field id="esp-conselho" label="Conselho" required>
              {(p) => (
                <Select
                  value={formData.conselho}
                  onValueChange={(value) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      conselho: value ? value : '',
                    }))
                  }>
                  <SelectTrigger id="sexo" className="w-full">
                    <SelectValue placeholder="Selecione o conselho" />
                  </SelectTrigger>
                  <SelectContent>
                    {conselho.map((e) => (
                      <SelectItem key={e} value={e}>
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </Field>
            <Field id="esp-registro" label="Número do registro" required hint="Inclua a UF, ex.: 123456-SP.">
              {(p) => (
                <Input
                  {...p}
                  placeholder="000000-UF"
                  value={formData.numero_registro}
                  onChange={(e) => setFormData((prevData) => ({ ...prevData, numero_registro: maskRegistro(e.target.value) }))}
                />)}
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

            <Field id="cidade" label="Cidade" required>
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  inputMode="text"
                  placeholder="Digite o nome da cidade"
                  name="cidade"
                  value={formData.cidade}
                  onChange={e => setFormData((prevData) => ({ ...prevData, cidade: e.target.value }))}
                  maxLength={40}
                />
              )}
            </Field>
            <Field id="bairro" label="Bairro"required>
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  inputMode="text"
                  placeholder="Digite o nome do bairro"
                  name="bairro"
                  value={formData.bairro}
                  onChange={e => setFormData((prevData) => ({ ...prevData, bairro: e.target.value }))}
                  maxLength={40}
                />
              )}
            </Field>
            <Field id="rua" label="Rua" className="sm:col-span-2" required>
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  inputMode="text"
                  placeholder="Digite o nome da rua"
                  name="rua"
                  value={formData.rua}
                  onChange={e => setFormData((prevData) => ({ ...prevData, rua: e.target.value }))}
                  maxLength={100}
                />
              )}
            </Field>
            <Field id="numero" label="Número" className="sm:col-span-1"required>
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  inputMode="text"
                  placeholder="Digite o número"
                  name="numero"
                  value={formData.numero}
                  onChange={e => setFormData((prevData) => ({ ...prevData, numero: e.target.value }))}
                  maxLength={10}
                />
              )}
            </Field>
          </div>

          <Field required id="senha" label="Senha" hint="A senha deve ter no mínimo 8 caracteres, incluindo letras maiúsculas, minúsculas, números e caracteres especiais.">
            {(fieldProps) => (
              <div className="relative">
                <Input
                  {...fieldProps}
                  type={showSenha ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Digite a nova senha"
                  className="pr-11"
                  aria-invalid={senhaError}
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

          {erro && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {erro}
            </p>
          )}


          <Button type="submit" size="lg" className="h-18 lg:h-11 w-full text-base">
            <Save className="h-4 w-4" />
            Cadastrar Especialista
          </Button>
        </form>
      </div>
    </div>
  )
}
