'use client'

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building, Edit, Loader, PersonStanding, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { AdministradorEditModal } from "@/components/painel/modal/administrador-edit-modal";
import { CadastroAdministradorForm } from "@/components/painel/forms/cadastro-administrador-form";
import { Administrador } from "@/lib/utils";

interface AdministradorResponse {
    administradores: []
}

export default function AdministradoresPage() {
    const [administradores, setAdministradores] = useState<Administrador[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<String | null>(null);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalEditOpen, setModalEditOpen] = useState(false);
    const [modalCadastroOpen, setModalCadastroOpen] = useState(false);
    const [selectedAdministrador, setSelectedAdministrador] = useState(null);


    const handleEditadministrador = (administrador: any) => {
        // Lógica para editar o administrador com o ID fornecido
        setSelectedAdministrador(administrador.id_administrador);
        setModalEditOpen(true);
    };

    const fetchAdministradores = async (pageNum: number = page, search: string = searchTerm) => {
        try {
            setLoading(true)
            const params = new URLSearchParams({ page: pageNum.toString(), search });
            if (search) params.append('nome', search);
            const response = await fetch(`/api/administradores?${params.toString()}`)
            if (!response.ok) {
                throw new Error('Erro ao buscar administradores')
            }

            const data: AdministradorResponse = await response.json()
            if (data) {
                // console.log('Especialistas:', data.especialistas)
                setAdministradores(data.administradores)
            } else {
                setAdministradores([])
            }
        } catch (error: any) {
            setError(error.message)
            console.error('Erro ao buscar administradores:', error)
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchAdministradores()
    }, [])
    return (
        <div>
            {
                modalEditOpen && selectedAdministrador && (
                    <AdministradorEditModal
                        administradorId={selectedAdministrador}
                        onClose={() => {
                            setModalEditOpen(false)
                            fetchAdministradores(1, searchTerm);
                        }}
                        sidebar={false}
                    />
                )
            }
            {
                modalCadastroOpen && (
                    <CadastroAdministradorForm
                        onClose={() => setModalCadastroOpen(false)}
                        onSuccess={() => {
                            setModalCadastroOpen(false);
                            fetchAdministradores(1, searchTerm); // Atualiza a lista de administradores após o cadastro
                        }}
                    />
                )
            }
            <div className="flex grid-cols-2">
                <Input
                    type="text"
                    placeholder="Pesquisar administradores..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mb-4 p-2 border h-12 border-gray-300 rounded"
                    onKeyDown={(e) => {
                        e.key === 'Enter' && fetchAdministradores(1, searchTerm)
                    }}
                />
                <Button onClick={() => fetchAdministradores(1, searchTerm)} size="icon-lg" className="hidden md:flex ml-4 h-12 w-12 rounded-full" aria-label="Pesquisar Administradores">
                    <Search />
                </Button>
                <Button onClick={() => setModalCadastroOpen(true)} size="icon-lg" className="ml-4 h-12 w-fit px-4 rounded-full bg-primary text-primary-foreground text-lg hover:bg-primary/90 transition-all duration-200">
                    <Plus />
                    Adicionar Administrador
                </Button>
            </div>

            {error && <p className="text-red-500 font-medium">Erro: {error}</p>}
            {loading ? <Loader className="h-8 w-8 animate-spin" /> : administradores.length === 0 ? (
                <div className="text-center py-12">
                    <div className="mx-auto w-24 h-32 bg-muted rounded-full flex items-center justify-center mb-4">
                        <PersonStanding className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground mb-2">Nenhum administrador encontrado</h3>
                </div>
            ) : (
                administradores.toSorted((a, b) => a.usuario.nome.localeCompare(b.usuario.nome)).map((administrador: any) => (
                    <div
                        key={administrador.id_administrador}
                        className="group p-4 mb-2 rounded-xl bg-card border border-border hover:border-border/80 hover:shadow-md transition-all duration-200"
                    >
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                <span className="flex shrink-0 h-14 w-14 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                    {administrador.usuario.nome.split(" ")[0].charAt(0).toUpperCase()}
                                </span>

                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-foreground text-lg truncate">
                                        {administrador.usuario.nome}
                                    </h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-muted-foreground w-full md:w-[420px] shrink-0">
                                <div className="flex items-center gap-1">
                                    {/* <Phone className="h-4 w-4" /> */}
                                    <Building className="h-4 w-4" />
                                    <span className="font-medium">Cargo:</span>
                                    <span>{administrador.cargo}</span>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditadministrador(administrador)}
                                className="h-14 text-lg"
                            >
                                <Edit className="h-5 w-5 mr-2" />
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

export function AdministradoresPageWithLayout() {
    return (
        <div className="p-4">
            <AdministradoresPage />
        </div>
    )
}