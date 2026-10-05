'use client'

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { buscarEndereco } from "@/lib/busca-cep";
import { maskCartaoSus, maskCEP, maskCPF, maskPhone, maskRegistro, onlyDigits } from "@/lib/masks";
import { Eye, EyeOff, Loader2, Save, Trash, X } from "lucide-react";
import { useEffect, useState } from "react";

const Sexo = [
    'MASCULINO',
    'FEMININO',
    'OUTRO'
]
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

const formatDate = (date: string) => {
    const [ano, mes, dia] = date.split('-')
    return `${dia}/${mes}/${ano}`
}



export function EspecialistaEditModal({ especialistaId, onClose, sidebar= false }: { especialistaId: string, onClose: () => void, sidebar: boolean }) {

    const [especialista, setEspecialista] = useState<any>(null)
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
        conselho: '',
        numero_registro: '',
        especialidade: ''
    })

    const [showSenha, setShowSenha] = useState(false)
    const [erro, setErro] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    const [senhaError, setSenhaError] = useState(false)

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const { user } = useAuth()
    const handleDelete = async () => {


        if (!user) {
            setErro("Erro ao deletar Especialista. Por favor, tente novamente.")
            return
        }
        try {
            setLoading(true)
            const response = await fetch(`/api/especialistas/${especialistaId}`, {
                method: 'DELETE',
                body: JSON.stringify({ userId: user.id_usuario })
            })

            if (!response.ok) {
                const errorData = await response.json();
                setErro(errorData.message || 'Erro ao deletar Especialista');
            } else {
                alert('Especialista deletado com sucesso!')
                onClose()
            }
        } catch (error) {
            console.error('Erro ao deletar Especialista:', error)
            setErro('Erro ao deletar Especialista. Por favor, tente novamente.')
        } finally {
            setLoading(false)
            setDeleteDialogOpen(false)
        }
    }


    const fetchEspecialista = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/especialistas/${especialistaId}`);
            if (!response.ok) {
                throw new Error('Erro ao buscar especialista');
            }
            const data = await response.json();
            setEspecialista(data.especialista);
            const esp = data.especialista
            setFormData({
                nome: esp.usuario.nome || '',
                sexo: esp.usuario.sexo || '',
                cpf: maskCPF(esp.usuario.cpf) || '',
                cep: maskCEP(esp.usuario.cep) || '',
                rua: esp.usuario.rua || '',
                bairro: esp.usuario.bairro || '',
                cidade: esp.usuario.cidade || '',
                numero: esp.usuario.numero || '',
                data_nascimento: new Date(esp.usuario.data_nascimento).toISOString().split('T')[0] || '',
                telefone: maskPhone(esp.usuario.telefone) || '',
                senha: '',
                conselho: esp.conselho || '',
                numero_registro: esp.numero_registro || '',
                especialidade: esp.especialidade || ''
            });
        } catch (error) {
            console.error('Erro ao buscar especialista:', error);
        } finally {
            setLoading(false);
        }
    }


    useEffect(() => {
        fetchEspecialista();
    }, [especialistaId])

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

    const handleSubmit = async (e: React.FormEvent) => {
        try {
            setLoading(true)
            e.preventDefault()
            setErro(null)
            setSenhaError(false)
            const { senha, ...rest } = formData
            const formattedFormData: Record<string, any> = {
                ...rest,
                cpf: onlyDigits(formData.cpf),
                cep: onlyDigits(formData.cep),
                telefone: onlyDigits(formData.telefone),
                data_nascimento: formData.data_nascimento ? new Date(formData.data_nascimento).toISOString() : null
            }
            if (senha && senha.trim() !== "") {
                formattedFormData.senha = senha;
            }
            console.log(formattedFormData)

            const response = await fetch(`/api/especialistas/${especialistaId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formattedFormData)
            })

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.errors && errorData.errors.senha) {
                    setSenhaError(true);
                    setErro(errorData.errors.senha[0]);
                } else {
                    setErro(errorData.message || 'Erro ao atualizar especialista');
                }
            } else {
                alert('Especialista atualizado com sucesso!')
                onClose()
            }
        } catch (error) {
            console.error('Erro ao atualizar paciente:', error)
            setErro('Erro ao atualizar paciente. Por favor, tente novamente.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20">
            <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-background p-6 rounded-lg shadow-lg" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
                <div className="flex flex-row justify-between mb-2">
                    <div>
                        <h1 className="text-primary font-medium text-lg">Editar usuário</h1>
                        <h2 className="text-muted-foreground text-sm">Edite as informações do usuário conforme desejado</h2>
                    </div>
                    <Button className={"rounded-full hover:bg-primary/90"}
                        size={"icon-lg"}
                        onClick={onClose}>
                        <X />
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
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Field id="nome" label="Nome" className="col-span-2">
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

                        <Field id="data_nascimento" label="Data de Nascimento">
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
                        <Field id="cpf" label="CPF" hint="Digite apenas os números do seu CPF.">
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
                        <Field id="sexo" label="Sexo">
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
                        <Field id="cep" label="CEP">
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

                        <Field id="cidade" label="Cidade">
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
                        <Field id="bairro" label="Bairro">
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
                        <Field id="rua" label="Rua" className="sm:col-span-2">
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
                        <Field id="numero" label="Número" className="sm:col-span-1">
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

                    <Field id="senha" label="Senha" hint="A senha deve ter no mínimo 8 caracteres, incluindo letras maiúsculas, minúsculas, números e caracteres especiais.">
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
                        Salvar Alterações
                    </Button>

                </form>
                {!sidebar && (
                    <Button variant="destructive" size="lg" onClick={() => setDeleteDialogOpen(true)} className="mt-4 h-18 lg:h-11 w-full text-base">
                        <Trash className="h-4 w-4" />
                        Apagar Usuário
                    </Button>
                )}
            </div>
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Tem certeza que deseja apagar este usuário?</AlertDialogTitle>
                        <AlertDialogDescription>
                            <span>Esta ação não pode ser desfeita.</span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction variant={"destructive"} onClick={handleDelete}>Apagar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}