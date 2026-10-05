'use client'

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Edit, Loader, PersonStanding, Plus, PlusCircle, Search, User } from "lucide-react";
import { useEffect, useState } from "react";
import { PacienteEditModal } from "@/components/painel/modal/paciente-edit-modal";
import { Metadata } from "next";
import { CadastroPacienteForm } from "@/components/painel/forms/cadastro-paciente-form";
import { Paciente } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { usePacientes } from "@/hooks/usePaciente";
import { maskCartaoSus, maskCPF } from "@/lib/masks";

interface PacienteResponse {
    pacientes: []
}

export default function PacientesPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const searchTimer = useDebounce(searchTerm, 500)

    const {pacientes, refetch, loading, error} = usePacientes(true, searchTimer)
    const [modalOpen, setModalOpen] = useState(false);
    const [modalCadastroOpen, setModalCadastroOpen] = useState(false);
    const [selectedPaciente, setSelectedPaciente] = useState(null);


    const handleEditpaciente = (paciente: any) => {
        // Lógica para editar o paciente com o ID fornecido
        setSelectedPaciente(paciente.id_paciente);
        setModalOpen(true);
    };
    return (
        <div>
            {
                modalOpen && selectedPaciente && (
                    <PacienteEditModal
                        pacienteId={selectedPaciente}
                        onClose={() => {
                            setModalOpen(false)
                            refetch();
                        }}
                        sidebar={false}
                    />
                )
            }
            {
                modalCadastroOpen && (
                    <CadastroPacienteForm
                        onClose={() => setModalCadastroOpen(false)}
                        onSuccess={() => {
                            setModalCadastroOpen(false);
                            refetch(); // Atualiza a lista de administradores após o cadastro;
                        }}
                    />
                )
            }
            <div className="flex grid-cols-2">
                <Input
                    type="text"
                    placeholder="Pesquisar pacientes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mb-4 p-2 border h-12 border-gray-300 rounded"
                    onKeyDown={(e) => {
                        e.key === 'Enter' && refetch();
                    }}
                />
                <Button onClick={() => refetch()} size="icon-lg" className="hidden md:flex ml-4 h-12 w-12 rounded-full" aria-label="Pesquisar Pacientes">
                    <Search/>
                </Button>
                <Button onClick={() => setModalCadastroOpen(true)} size="icon-lg" className="ml-4 h-12 w-fit px-4 rounded-full bg-primary text-primary-foreground text-lg hover:bg-primary/90 transition-all duration-200">
                    <Plus />
                    Adicionar Paciente
                </Button>
            </div>

            {error && <p className="text-red-500 font-medium">Erro: {error}</p>}
            {loading ? <Loader className="h-8 w-8 animate-spin" />: pacientes.length === 0 ? (
                <div className="text-center py-12">
                    <div className="mx-auto w-24 h-32 bg-muted rounded-full flex items-center justify-center mb-4">
                    <PersonStanding className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground mb-2">Nenhum paciente encontrado</h3>
                </div>
                ) : (
                    pacientes.toSorted((a, b) => a.usuario.nome.localeCompare(b.usuario.nome)).map ((paciente: any) => (
                        <div  
                            key={paciente.id_paciente}
                            className="group p-4 mb-2 rounded-xl bg-card border border-border hover:border-border/80 hover:shadow-md transition-all duration-200"
                        >
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                {paciente.usuario.nome.split(" ")[0].charAt(0).toUpperCase()}
                            </span>

                            <div className="space-y-3 flex-1">
                                <div className="flex items-center gap-3">
                                <h3 className="font-semibold text-foreground text-lg">{paciente.usuario.nome}</h3>
                                {/* {getStatusBadge(paciente.status)} */}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                    {/* <Phone className="h-4 w-4" /> */}
                                    <PlusCircle className="h-4 w-4" />
                                    <span className="font-medium">Cartão SUS:</span>
                                    <span>{maskCartaoSus(paciente.cartao_sus)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <User className="h-4 w-4" />
                                    <span className="font-medium">CPF:</span>
                                    <span>{maskCPF(paciente.usuario.cpf)}</span>
                                </div>
                                </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditpaciente(paciente)}
                                className="h-14 text-lg"
                            >
                                <Edit className="h-16 w-16 mr-2" />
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

export function PacientesPageWithLayout() {
    return (
        <div className="p-4">
            <PacientesPage />
        </div>
    )
}