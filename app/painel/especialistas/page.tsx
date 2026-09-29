'use client'

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClipboardPlus, Edit, Loader, PersonStanding, Plus, PlusCircle, Search, User } from "lucide-react";
import { useEffect, useState } from "react";
import { CadastroEspecialistaForm } from "@/components/painel/forms/cadastro-especialista-form";
import { EspecialistaEditModal } from "@/components/painel/modal/especialista-edit-modal";
import { Especialista } from "@/lib/utils";

interface EspecialistaResponse {
    especialistas: []
}

export default function EspecialistasPage() {
    const [especialistas, setEspecialistas] = useState<Especialista[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<String | null>(null);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalEditOpen, setModalEditOpen] = useState(false);
    const [modalCadastroOpen, setModalCadastroOpen] = useState(false);
    const [selectedEspecialista, setSelectedEspecialista] = useState(null);


    const handleEditespecialista = (especialista: any) => {
        // Lógica para editar o especialista com o ID fornecido
        setSelectedEspecialista(especialista.id_especialista);
        setModalEditOpen(true);
    };

    const fetchEspecialistas = async (pageNum: number = page, search: string = searchTerm) => {
        try {
            setLoading(true)
            const params = new URLSearchParams({ page: pageNum.toString(), search });
            if (search) params.append('nome', search);
            const response = await fetch(`/api/especialistas?${params.toString()}`)
            if (!response.ok) {
                throw new Error('Erro ao buscar especialistas')
            }

            const data: EspecialistaResponse = await response.json()
            if (data) {
                // console.log('Especialistas:', data.especialistas)
                setEspecialistas(data.especialistas)
            } else {
                setEspecialistas([])
            }
        } catch (error: any) {
            setError(error.message)
            console.error('Erro ao buscar especialistas:', error)
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchEspecialistas()
    }, [])
    return (
        <div>
            {
                modalEditOpen && selectedEspecialista && (
                    <EspecialistaEditModal
                        especialistaId={selectedEspecialista}
                        onClose={() => {
                            setModalEditOpen(false)
                            fetchEspecialistas(1, searchTerm);
                        }}
                    />
                )
            }
            {
                modalCadastroOpen && (
                    <CadastroEspecialistaForm
                        onClose={() => setModalCadastroOpen(false)}
                        onSuccess={() => {
                            setModalCadastroOpen(false);
                            fetchEspecialistas(1, searchTerm); // Atualiza a lista de especialistas após o cadastro
                        }}
                    />
                )
            }
            <div className="flex grid-cols-2">
                <Input
                    type="text"
                    placeholder="Pesquisar especialistas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mb-4 p-2 border h-12 border-gray-300 rounded"
                    onKeyDown={(e) => {
                        e.key === 'Enter' && fetchEspecialistas(1, searchTerm)
                    }}
                />
                <Button onClick={() => fetchEspecialistas(1, searchTerm)} size="icon-lg" className="ml-4 h-12 w-12 rounded-full">
                    <Search />
                </Button>
                <Button onClick={() => setModalCadastroOpen(true)} size="icon-lg" className="ml-4 h-12 w-fit px-4 rounded-full bg-primary text-primary-foreground text-lg hover:bg-primary/90 transition-all duration-200">
                    <Plus />
                    Adicionar Especialista
                </Button>
            </div>

            {error && <p className="text-red-500 font-medium">Erro: {error}</p>}
            {loading ? <Loader className="h-8 w-8 animate-spin" /> : especialistas.length === 0 ? (
                <div className="text-center py-12">
                    <div className="mx-auto w-24 h-32 bg-muted rounded-full flex items-center justify-center mb-4">
                        <PersonStanding className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground mb-2">Nenhum especialista encontrado</h3>
                </div>
            ) : (
                especialistas.toSorted((a, b) => a.usuario.nome.localeCompare(b.usuario.nome)).map((especialista: any) => (
                    <div
                        key={especialista.id_especialista}
                        className="group p-4 mb-2 rounded-xl bg-card border border-border hover:border-border/80 hover:shadow-md transition-all duration-200"
                    >
                        {/* Alterado para flex-col no mobile e flex-row no desktop para melhor responsividade */}
                        <div className="flex flex-col md:flex-row md:items-center gap-4">

                            {/* Avatar e Nome - flex-1 empurra os itens seguintes, min-w-0 permite o truncate funcionar */}
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                <span className="flex shrink-0 h-14 w-14 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                    {especialista.usuario.nome.split(" ")[0].charAt(0).toUpperCase()}
                                </span>

                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-foreground text-lg truncate">
                                        {especialista.usuario.nome}
                                    </h3>
                                </div>
                            </div>

                            {/* Info Block - Largura padronizada (md:w-[420px]) para alinhar as colunas perfeitamente */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-muted-foreground w-full md:w-[420px] shrink-0">
                                <div className="flex items-center gap-1 min-w-0">
                                    <PlusCircle className="h-4 w-4 shrink-0" />
                                    <span className="font-medium shrink-0">Especialidade:</span>
                                    <span className="truncate">{especialista.especialidade}</span>
                                </div>
                                <div className="flex items-center gap-1 min-w-0">
                                    <ClipboardPlus className="h-4 w-4 shrink-0" />
                                    <span className="font-medium shrink-0">Registro:</span>
                                    <span className="truncate">{especialista.numero_registro}</span>
                                </div>
                            </div>

                            {/* Botão */}
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditespecialista(especialista)}
                                className="h-14 text-lg shrink-0 w-full md:w-auto"
                            >
                                {/* Correção de UI: O ícone estava h-16 w-16 (maior que o próprio botão h-14) */}
                                <Edit className="h-5 w-5 md:mr-2" />
                                <span className="hidden lg:block">
                                    Editar
                                </span>
                            </Button>
                        </div>
                    </div>
                )
                ))}
        </div>
    )
}

export function EspecialistasPageWithLayout() {
    return (
        <div className="p-4">
            <EspecialistasPage />
        </div>
    )
}