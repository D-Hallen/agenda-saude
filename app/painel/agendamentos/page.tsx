'use client';
import { useEffect, useState } from 'react';
import { AgendaMensal } from '@/components/painel/agenda/agenda-mensal';
import { AgendaDiaria } from '@/components/painel/agenda/agenda-diaria';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Agenda, Especialista, Paciente } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AgendaSemanal } from '@/components/painel/agenda/agenda-semanal';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PacienteResponse { pacientes: Paciente[] }
interface EspecialistaResponse { especialistas: Especialista[] }
interface AgendasResponse { agendas: Agenda[] }

export default function TelaDeAgendamentos() {
    const [diaSelecionado, setDiaSelecionado] = useState<Date | null>(null);
    const [pacientes, setPacientes] = useState<PacienteResponse['pacientes']>([]);
    const [especialistas, setEspecialistas] = useState<EspecialistaResponse['especialistas']>([]);
    const [error, setError] = useState('');
    const [agendas, setAgendas] = useState<AgendasResponse['agendas']>([]);
    const [loading, setLoading] = useState(false);
    const [visualizacao, setVisualizacao] = useState<'mensal' | 'semanal'>('mensal')
    const [dataReferencia, setDataReferencia] = useState(new Date()) // Controla o mês/semana atual
    const [filtroEspecialista, setFiltroEspecialista] = useState<string>('todos')

    const fetchPacientes = async () => {
        try {
            setLoading(true)
            const response = await fetch(`/api/pacientes?simples=true}`)
            if (!response.ok) {
                throw new Error('Erro ao buscar pacientes')
            }

            const data: PacienteResponse = await response.json()
            if (data) {
                // console.log('Pacientes:', data.pacientes)
                setPacientes(data.pacientes)
            } else {
                setPacientes([])
            }
        } catch (error: any) {
            setError(error.message)
            console.error('Erro ao buscar pacientes:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchEspecialistas = async () => {
        try {
            setLoading(true)
            const response = await fetch(`/api/especialistas?simples=true}`)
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

    const fetchAgenda = async (especialista?: Especialista) => {
        try {
            setLoading(true)
            const response = await fetch(`/api/agendas?${especialista ? "&id_especialista=" + especialista.id_especialista : ''}`)
            if (!response.ok) {
                throw new Error('Erro ao buscar agendas do especialista')
            }

            const data: AgendasResponse = await response.json()
            if (data) {

                setAgendas(data.agendas)
            } else {
                setAgendas([])
            }
        } catch (error: any) {
            setError(error.message)
            console.error('Erro ao buscar agendas do especialista:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPacientes()
        fetchEspecialistas()
        fetchAgenda()
    }, [])


    return (
        <div className="flex h-full flex-col space-y-6 p-6">
            {/* CABEÇALHO E CONTROLES */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Gestão de Agendamentos</h1>
                    <p className="text-muted-foreground capitalize">
                        {format(dataReferencia, "MMMM 'de' yyyy", { locale: ptBR })}
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    {/* Seletor de Especialista poderia entrar aqui (Opcional) */}
                    <Tabs
                        value={visualizacao}
                        onValueChange={(v) => setVisualizacao(v as 'mensal' | 'semanal')}
                    >
                        <TabsList className="grid w-[200px] grid-cols-2">
                            <TabsTrigger value="mensal">Mensal</TabsTrigger>
                            <TabsTrigger value="semanal">Semanal</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            {/* ÁREA DO CALENDÁRIO (Renderização Condicional) */}
            <div className="flex-1">
                {visualizacao === 'mensal' ? (
                    <AgendaMensal
                        dataReferencia={dataReferencia}
                        filtroEspecialista={filtroEspecialista}
                        agendas={agendas}
                        onSelecionarDia={(dia) => {
                            // Ao clicar num dia do calendário mensal, abre o painel lateral com a AgendaDiaria
                            setDiaSelecionado(dia)
                        }}
                    />
                ) : (
                    <AgendaSemanal
                        dataReferencia={dataReferencia}
                        filtroEspecialista={filtroEspecialista}
                        agendas={agendas}
                        onSelecionarHorario={(idAgenda) => {
                            console.log("Abrir modal de agendar para a vaga:", idAgenda)
                        }}
                    />
                )}
            </div>

            {/* PAINEL LATERAL (Detalhes do Dia - Aberto apenas na visão mensal) */}
            <Sheet
                open={!!diaSelecionado}
                onOpenChange={(open) => !open && setDiaSelecionado(null)}
            >
                <SheetContent side="right" className="w-full overflow-hidden sm:max-w-md md:max-w-lg lg:max-w-xl">
                    <SheetHeader className="mb-4">
                        <SheetTitle>Painel de Atendimentos</SheetTitle>
                    </SheetHeader>

                    {diaSelecionado && (
                        <AgendaDiaria
                            diaSelecionado={diaSelecionado}
                            agendas={agendas}
                            onAgendar={(idAgenda) => {
                                console.log('Iniciar processo de agendamento para a vaga', idAgenda)
                                // Aqui você pode redirecionar para a tela de criar agendamento ou abrir outro modal
                            }}
                            onVerDetalhes={(idAgendamento) => {
                                console.log('Ver prontuário/detalhes do agendamento', idAgendamento)
                            }}
                        />
                    )}
                </SheetContent>
            </Sheet>
        </div>
    )
}