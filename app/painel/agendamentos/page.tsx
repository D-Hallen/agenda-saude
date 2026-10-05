'use client';
import { useEffect, useState } from 'react';
import { AgendaMensal } from '@/components/painel/agenda/agenda-mensal';
import { AgendaDiaria } from '@/components/painel/agenda/agenda-diaria';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Agenda, Especialista, Paciente } from '@/lib/utils';
import { addMonths, addWeeks, endOfWeek, format, startOfWeek, subMonths, subWeeks } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AgendaSemanal } from '@/components/painel/agenda/agenda-semanal';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AgendaCalendarioCadastro } from '@/components/painel/forms/cadastro-agenda-modal';
import { useRouter } from 'next/navigation';
import { usePacientes } from '@/hooks/usePaciente';
import { useEspecialistas } from '@/hooks/useEspecialista';
import { useAgendas } from '@/hooks/useAgenda';

function getChaveDataUTC(dataIso: string | Date) {
    const data = typeof dataIso === 'string' ? new Date(dataIso) : dataIso;
    return data.toLocaleDateString('en-CA', { timeZone: 'UTC' });
}


export default function TelaDeAgendamentos() {
    const [diaSelecionado, setDiaSelecionado] = useState<Date | null>(null);
    
    const {especialistas, loading: loadingEspecialistas, error: errorEspecialistas, refetch: refetchEspecialistas} = useEspecialistas(true);
    const {agendas, loading: loadingAgendas, error: errorAgendas, refetch: refetchAgendas} = useAgendas()

    const [visualizacao, setVisualizacao] = useState<'mensal' | 'semanal'>('mensal')
    const [dataReferencia, setDataReferencia] = useState(new Date()) // Controla o mês/semana atual
    const [filtroEspecialista, setFiltroEspecialista] = useState<string>('todos')
    const [agendaModalOpen, setAgendaModalOpen] = useState(false)
    
    const router = useRouter()
    const loading = loadingEspecialistas || loadingAgendas ;
    const error = errorEspecialistas || errorAgendas;

    const irParaAnterior = () => {
        if (visualizacao === 'mensal') {
            setDataReferencia((prev) => subMonths(prev, 1)) // Volta 1 mês
        } else {
            setDataReferencia((prev) => subWeeks(prev, 1))  // Volta 1 semana
        }
    }

    const irParaProximo = () => {
        if (visualizacao === 'mensal') {
            setDataReferencia((prev) => addMonths(prev, 1)) // Avança 1 mês
        } else {
            setDataReferencia((prev) => addWeeks(prev, 1))  // Avança 1 semana
        }
    }

    const irParaHoje = () => {
        setDataReferencia(new Date()) // Retorna pro dia/mês atual
    }



    const tituloCalendario = visualizacao === 'mensal'
        ? format(dataReferencia, "MMMM 'de' yyyy", { locale: ptBR })
        : `Semana de ${format(startOfWeek(dataReferencia, { weekStartsOn: 0 }), "dd/MM")} a ${format(endOfWeek(dataReferencia, { weekStartsOn: 0 }), "dd/MM")}`;


    const retornaNomeEspecialista = (e: Especialista) => {
        let nome = ''
        if (e.conselho != "COREN") {
            e.usuario.sexo == "FEMININO" ? nome += "Dra. " : nome += "Dr. "
        }

        nome += e.usuario.nome.split(" ")[0] + ' ' + e.usuario.nome.split(" ")[1]

        return nome
    }

    const agendasFiltradasPeloMedico = agendas.filter((agenda) => {
        return filtroEspecialista === 'todos' || agenda.id_especialista === filtroEspecialista;
    });

    const agendasDoDiaSelecionado = diaSelecionado
        ? agendasFiltradasPeloMedico.filter((agenda) =>
            getChaveDataUTC(agenda.data_hora) === getChaveDataUTC(diaSelecionado)
        )
        : [];


    return (
        <div className="flex h-full flex-col space-y-6 md:p-6">
            {
                agendaModalOpen && (
                    <AgendaCalendarioCadastro
                        onClose={() => setAgendaModalOpen(false)}
                        onSuccess={() => {
                            setAgendaModalOpen(false);
                            refetchEspecialistas();
                        }
                        }
                        especialistas={especialistas}
                    />
                )
            }
            {/* CABEÇALHO E CONTROLES */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                {/* Lado Esquerdo: Navegação e Título */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 rounded-md border bg-background p-1 shadow-sm">
                        <Button variant="ghost" size="icon" onClick={irParaAnterior} className="h-8 w-8">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={irParaHoje} className="h-8 font-medium">
                            Hoje
                        </Button>
                        <Button variant="ghost" size="icon" onClick={irParaProximo} className="h-8 w-8">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                    <h1 className="w-[250px] text-2xl font-bold tracking-tight capitalize">
                        {tituloCalendario}
                    </h1>
                </div>

                {/* Lado Direito: Filtros e Tabs */}
                <div className="md:flex items-center gap-4">
                    < Button type="button" variant="default" onClick={() => setAgendaModalOpen(true)
                    }>
                        <Calendar />
                        Cadastrar horários
                    </Button >
                    <Select value={filtroEspecialista} onValueChange={(value) => setFiltroEspecialista(value ?? 'todos')}>
                        <SelectTrigger id="filtro-especialista" className="sm:w-60">
                            <SelectValue placeholder="Selecione um especialista">
                                {filtroEspecialista === 'todos'
                                    ? 'Todos os especialistas'
                                    : (() => {
                                        const especialista = especialistas.find((e) => e.id_especialista === filtroEspecialista)
                                        return especialista
                                            ? `${retornaNomeEspecialista(especialista)}`
                                            : 'Selecione um especialista'
                                    })()}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent className={"w-full"}>
                            <SelectItem value="todos">Todos os especialistas</SelectItem>
                            {especialistas.map((e) => (
                                <SelectItem key={e.id_especialista} value={e.id_especialista}>
                                    {e.usuario.nome} — {e.especialidade}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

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
                        agendas={agendasFiltradasPeloMedico}
                        onSelecionarDia={(dia) => {
                            // Ao clicar num dia do calendário mensal, abre o painel lateral com a AgendaDiaria
                            setDiaSelecionado(dia)
                        }}
                    />
                ) : (
                    <AgendaSemanal
                        dataReferencia={dataReferencia}
                        agendas={agendasFiltradasPeloMedico}
                        onSelecionarHorario={(idAgenda) => {
                            console.log("Abrir modal de agendar para a vaga:", idAgenda)
                            const agendaEncontrada = agendas.find(e => e.id_agenda === idAgenda)
                            if (agendaEncontrada) { router.push(`/painel/agendar?especialista=${agendaEncontrada.id_especialista}&agenda=${agendaEncontrada.id_agenda}`) }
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
                            agendas={agendasDoDiaSelecionado}
                            onAtualizar={() => refetchAgendas()}
                        />
                    )}
                </SheetContent>
            </Sheet>
        </div>
    )
}