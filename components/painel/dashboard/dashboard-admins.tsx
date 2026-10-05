'use client'

import Link from 'next/link'
import {
    Users,
    CalendarDays,
    Activity,
    UserPlus,
    CalendarPlus,
    Clock,
    CheckCircle,
    ArrowRight
} from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { CadastroPacienteForm } from '../forms/cadastro-paciente-form';
import { useState } from 'react';

// Tipagens baseadas no que o Service vai nos entregar
export interface EstatisticasHoje {
    totalConsultas: number;
    vagasLivres: number;
    atendimentosConcluidos: number;
}

export interface EspecialistaPlantao {
    id_especialista: string;
    nome: string;
    especialidade: string;
    totalAgendados: number;
    atendidos: number;
}

export interface PacienteFila {
    id_agendamento: string;
    hora: string; // Ex: "08:30"
    pacienteNome: string;
    especialistaNome: string;
    status: 'RESERVADO' | 'CONCLUIDO' | 'CANCELADO';
}

type Props = {
    estatisticas: EstatisticasHoje;
    especialistasPlantao: EspecialistaPlantao[];
    filaHoje: PacienteFila[];
}

export default function DashboardAdmin({ estatisticas, especialistasPlantao, filaHoje }: Props) {
    const [modalCadastroOpen, setModalCadastroOpen] = useState(false)

    // Calcula o progresso geral do dia
    const taxaOcupacao = estatisticas.totalConsultas > 0
        ? Math.round((estatisticas.totalConsultas / (estatisticas.totalConsultas + estatisticas.vagasLivres)) * 100)
        : 0;

    return (
        <div className="flex w-full flex-col space-y-6 p-4 md:p-8">
            {
                modalCadastroOpen && (
                    <CadastroPacienteForm
                        onClose={() => setModalCadastroOpen(false)}
                        onSuccess={() => {
                            setModalCadastroOpen(false);
                        }}
                    />
                )
            }

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Painel da Recepção</h1>
                    <p className="text-muted-foreground">Visão geral dos atendimentos e fluxo da unidade hoje.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" onClick={() => setModalCadastroOpen(true)} className="gap-2 bg-background">
                            <UserPlus className="h-4 w-4" /> Cadastrar Paciente
                        </Button>
                    <Link href="painel/agendar">
                        <Button variant="secondary" className="gap-2">
                            <CalendarPlus className="h-4 w-4" /> Novo Agendamento
                        </Button>
                    </Link>
                    <Link href="/painel/agendamentos">
                        <Button className="gap-2">
                            <CalendarDays className="h-4 w-4" /> Gerenciar Calendário
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Consultas Agendadas</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{estatisticas.totalConsultas}</div>
                        <p className="text-xs text-muted-foreground">Pacientes esperados hoje</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Atendimentos Concluídos</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{estatisticas.atendimentosConcluidos}</div>
                        <p className="text-xs text-muted-foreground">
                            {estatisticas.totalConsultas > 0
                                ? `${Math.round((estatisticas.atendimentosConcluidos / estatisticas.totalConsultas) * 100)}% da meta diária`
                                : 'Sem atendimentos hoje'}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Vagas Ociosas</CardTitle>
                        <CalendarDays className="h-4 w-4 text-secondary-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{estatisticas.vagasLivres}</div>
                        <p className="text-xs text-muted-foreground">Horários disponíveis para encaixe</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Taxa de Ocupação</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{taxaOcupacao}%</div>
                        <div className="mt-2 h-2 w-full rounded-full bg-muted">
                            <div
                                className="h-2 rounded-full bg-primary"
                                style={{ width: `${taxaOcupacao}%` }}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Fila de Atendimento</CardTitle>
                        <CardDescription>Próximos pacientes agendados para hoje.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">Hora</TableHead>
                                    <TableHead>Paciente</TableHead>
                                    <TableHead>Médico(a)</TableHead>
                                    <TableHead className="text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filaHoje.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                            Nenhum paciente na fila no momento.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filaHoje.map((paciente) => (
                                        <TableRow key={paciente.id_agendamento}>
                                            <TableCell className="font-medium text-primary">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {paciente.hora}
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-semibold">{paciente.pacienteNome}</TableCell>
                                            <TableCell className="text-muted-foreground">{paciente.especialistaNome}</TableCell>
                                            <TableCell className="text-right">
                                                {paciente.status === 'CONCLUIDO' ? (
                                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                        Concluído
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                                        Aguardando
                                                    </Badge>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Especialistas Hoje</CardTitle>
                        <CardDescription>Progresso das agendas individuais.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {especialistasPlantao.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center">Nenhum especialista com agenda para hoje.</p>
                        ) : (
                            especialistasPlantao.map((medico) => {
                                const progresso = medico.totalAgendados > 0
                                    ? Math.round((medico.atendidos / medico.totalAgendados) * 100)
                                    : 0;

                                return (
                                    <div key={medico.id_especialista} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <p className="text-sm font-semibold">{medico.nome}</p>
                                                <p className="text-xs text-muted-foreground">{medico.especialidade}</p>
                                            </div>
                                            <span className="text-xs font-medium text-muted-foreground">
                                                {medico.atendidos} / {medico.totalAgendados}
                                            </span>
                                        </div>
                                        {/* Barra de progresso individual */}
                                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all"
                                                style={{ width: `${progresso}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}