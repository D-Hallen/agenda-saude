'use client'

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { buscarEndereco } from "@/lib/busca-cep";
import { maskCartaoSus, maskCEP, maskCPF, maskPhone, onlyDigits } from "@/lib/masks";
import { Eye, EyeOff, Loader2, LogIn, X } from "lucide-react";
import { useEffect, useState } from "react";

const Sexo = [
    'MASCULINO',
    'FEMININO',
    'OUTRO'
]

const formatDate = (date: string) => {
    const [ano, mes, dia] = date.split('-')
    return `${dia}/${mes}/${ano}`
}


export function PacienteEditModal({ pacienteId, onClose }: { pacienteId: string, onClose: () => void }) {

    const [paciente, setPaciente] = useState<any>(null)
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
        cartao_sus: ''
    })

    const [showSenha, setShowSenha] = useState(false)
    const [showConfirmSenha, setShowConfirmSenha] = useState(false)
    const [erro, setErro] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    
    const [senhaError, setSenhaError] = useState(false)
    const [confirmaSenhaError, setConfirmaSenhaError] = useState(false)

    const [confirmSenha, setConfirmSenha] = useState('')


    const fetchPaciente = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/pacientes/${pacienteId}`);
            if (!response.ok) {
                throw new Error('Erro ao buscar paciente');
            }
            const data = await response.json();
            setPaciente(data.paciente);
            const pac = data.paciente
            setFormData({
                nome: pac.usuario.nome || '',
                sexo: pac.sexo || '',
                cpf: pac.usuario.cpf || '',
                cep: pac.usuario.cep || '',
                rua: pac.usuario.rua || '',
                bairro: pac.usuario.bairro || '',
                cidade: pac.usuario.cidade || '',
                numero: pac.usuario.numero || '',
                data_nascimento: pac.usuario.data_nascimento || '',
                telefone: pac.usuario.telefone || '',
                senha: '', // Não preenche a senha por motivos de segurança
                cartao_sus: pac.cartao_sus || ''
            });
        } catch (error) {
            console.error('Erro ao buscar paciente:', error);
        } finally {
            setLoading(false);
        }
    }


    useEffect (() => {
        fetchPaciente();
    }, [pacienteId])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData((prevData) => ({
        ...prevData,
        [name]: value
        }))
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

    const handleSubmit = async (e: React.FormEvent) => {

    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20">
            <div className="bg-background p-6 rounded-lg shadow-lg" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
                <div className="flex flex-row justify-between">
                    <h1 className="text-primary font-medium text-lg">Editar usuário</h1>
                    <Button className={"rounded-full hover:bg-primary/90"} 
                      size={"icon-lg"} 
                      onClick={onClose}>
                        <X/>
                    </Button>
                </div>
                {
                    loading ? (
                        <div className="flex items-center justify-center">
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            <p>Carregando...</p>
                        </div>
                    ) : (
                        <></>
                    )
                }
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
                        <Field id="cartao_sus" label="Cartão Nacional de Saúde (CNS)" required hint="Digite apenas os números do seu cartão SUS.">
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

                            <Field id="cidade" label="Cidade" required>
                                {(fieldProps) => (
                                    <Input
                                        {...fieldProps}
                                        inputMode="text"
                                        placeholder="Digite o nome da cidade"
                                        name="cidade"
                                        value={formData.cidade}
                                        onChange={handleChange}
                                        maxLength={40}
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
                                        maxLength={40}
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
                                    maxLength={100}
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
                                        maxLength={10}
                                    />
                                )}
                            </Field>
                        </div>

                        {loading && (
                            <div className="flex items-center justify-center">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                <p>Carregando...</p>
                            </div>
                        )}
                                    
                        <Field id="senha" label="Senha" required hint="A senha deve ter no mínimo 8 caracteres, incluindo letras maiúsculas, minúsculas, números e caracteres especiais.">
                        {(fieldProps) => (
                        <div className="relative">
                            <Input
                            {...fieldProps}
                            type={showSenha ? 'text' : 'password'}
                            autoComplete="current-password"
                            placeholder="Digite sua senha"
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
                    
                    <Field id="confirm-senha" label="Confirmar Senha" required>
                        {(fieldProps) => (
                        <div className="relative">
                            <Input
                            {...fieldProps}
                            type={showConfirmSenha ? 'text' : 'password'}
                            autoComplete="current-password"
                            placeholder="Digite sua senha novamente"
                            className="pr-11"
                            aria-invalid={confirmaSenhaError}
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


                    <Button type="submit" size="lg" className="h-18 lg:h-11 w-full text-base">
                        <LogIn className="size-5" />
                        Cadastrar
                    </Button>

                    </form>
            </div>
        </div>
    )
}