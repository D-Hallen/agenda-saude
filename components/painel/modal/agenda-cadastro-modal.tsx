'use client'

import * as React from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field } from '@/components/ui/field'
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, Save, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { maskHora } from '@/lib/masks';

type Especialista = {
    id_especialista: string
    conselho: string
    especialidade: string
    usuario: {
        nome: string
    }
}

const diasSemana = [
    { dia: "segunda", value: 1, label: "Segunda-Feira" },
    { dia: "terca", value: 2, label: "Terça-Feira" },
    { dia: "quarta", value: 3, label: "Quarta-Feira" },
    { dia: "quinta", value: 4, label: "Quinta-Feira" },
    { dia: "sexta", value: 5, label: "Sexta-Feira" },
]

const duracao = [
    "15 MIN",
    "30 MIN",
    "1 HORA"
]
const duracaoMap: Record<string, number> = {
    "15 MIN": 15,
    "30 MIN": 30,
    "1 HORA": 60,
};

export function AgendaCalendarioCadastro({ onSuccess, onClose, especialistas }: { onSuccess: () => void; onClose: () => void; especialistas: Especialista[] }) {
    const [loading, setLoading] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        especialista: null as Especialista | null,
        periodo_inicio: '',
        periodo_final: '',
        horarioInicio: '',
        horarioFim: '',
        dias_semana: [] as number[],
        duracao: ''
    })


    const formatDate = (date: string) => {
        const [ano, mes, dia] = date.split('-')
        return `${dia}/${mes}/${ano}`
    }

    const handleDate = (date: Date | undefined, ind: string) => {
        if (date) {
            const formattedDate = date.toISOString().split('T')[0] // Formata para YYYY-MM-DD
            if (ind == 'inicio') {
                setFormData((prevData) => ({
                    ...prevData,
                    periodo_inicio: formattedDate
                }))
            } else {
                setFormData((prevData) => ({
                    ...prevData,
                    periodo_final: formattedDate
                }))
            }
        }
    }

    // 1. Dicionário para converter o texto da duração em números (minutos)
    const duracaoMap: Record<string, number> = {
        "15 MIN": 15,
        "30 MIN": 30,
        "1 HORA": 60,
    };

    const handleEspecialista = async (idSelecionado: string | null) => {
        if (!idSelecionado) return

        const especialista = especialistas.find(
            (e) => e.id_especialista === idSelecionado
        );

        if (especialista) {
            setFormData((prev) => ({
                ...prev,
                especialista: especialista,
                agenda: null
            }));
        }

        if (!especialista) return
    }


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro(null)
        setLoading(true)

        if (!formData.dias_semana || formData.dias_semana.length === 0) {
            setErro("Valores Inválidos: Selecione pelo menos um dia da semana.");
            setLoading(false)
            return;
        }

        try {
            const minutosPorConsulta = duracaoMap[formData.duracao] || 30;
            const horariosGerados: string[] = [];

            // 2. Desmembrar as datas para evitar problemas de fuso horário ao instanciar o Date
            const [anoIni, mesIni, diaIni] = formData.periodo_inicio.split('-').map(Number);
            const [anoFim, mesFim, diaFim] = formData.periodo_final.split('-').map(Number);

            const dataAtual = new Date(anoIni, mesIni - 1, diaIni);
            const dataFinal = new Date(anoFim, mesFim - 1, diaFim);

            const [horaIni, minIni] = formData.horarioInicio.split(':').map(Number);
            const [horaFim, minFim] = formData.horarioFim.split(':').map(Number);

            if (horaIni > 23 || horaFim > 23 || minIni > 59 || minFim > 59) {
                setErro("Valores Inválidos: Horário Inválido.")
                return
            }

            if (dataFinal < dataAtual) {
                setErro("Valores Inválidos: Data Inicial maior que Data Final.")
                return
            }

            while (dataAtual <= dataFinal) {

                // NOVO: Pega o dia da semana atual (0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb)
                const diaDaSemanaAtual = dataAtual.getDay();

                // Verifica se o dia de hoje está no array de selecionados
                if (formData.dias_semana.includes(diaDaSemanaAtual)) {

                    // Cria o marco zero (início do turno) para o dia atual
                    let turnoAtual = new Date(dataAtual);
                    turnoAtual.setHours(horaIni, minIni, 0, 0);

                    // Cria o marco final (fim do turno) para o dia atual
                    const limiteDiario = new Date(dataAtual);
                    limiteDiario.setHours(horaFim, minFim, 0, 0);

                    // 4. Loop: Fatiar o horário do dia usando a duração em minutos
                    while (turnoAtual < limiteDiario) {
                        const terminoDestaConsulta = new Date(turnoAtual.getTime() + minutosPorConsulta * 60000);

                        if (terminoDestaConsulta <= limiteDiario) {
                            horariosGerados.push(turnoAtual.toISOString());
                        }

                        turnoAtual = terminoDestaConsulta;
                    }
                } // <-- Fim do bloco IF do dia da semana

                // Avança para o dia seguinte (IMPORTANTE: DEVE FICAR FORA DO IF)
                dataAtual.setDate(dataAtual.getDate() + 1);
            }

            // 5. Monta o payload exatamente como o Zod do Back-end exige
            const payloadEnvio = {
                id_especialista: formData.especialista?.id_especialista,
                horarios: horariosGerados,
            };

            // Exemplo de requisição:
            const response = await fetch('/api/agendas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payloadEnvio)
            });

            const data = await response.json()
            if (!response.ok || data.error) {
                setErro(data.error || 'Ocorreu um erro ao criar horarios.' + (data.message ? ` Detalhes: ${data.message}` : ''))
                return
            }
            alert('Horarios registrados com sucesso!')
            setErro(null)
            onSuccess()

        } catch (error) {
            console.error("Erro ao gerar agenda:", error);
        } finally {
            setLoading(false)
        }
    };

    const handleDiaSemana = (valorDia: number, isChecked: boolean) => {
        setFormData((prev) => {
            const diasSelecionados = prev.dias_semana || []; // Inicia vazio se não existir

            if (isChecked) {
                // Adiciona o dia selecionado
                return { ...prev, dias_semana: [...diasSelecionados, valorDia] };
            } else {
                // Remove o dia desmarcado
                return { ...prev, dias_semana: diasSelecionados.filter((d: number) => d !== valorDia) };
            }
        });
    };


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
            <div className="bg-background lg:w-1/3 p-6 rounded-lg shadow-lg" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
                <div className="flex flex-row justify-between mb-2">
                    <div>
                        <h1 className="text-primary font-medium text-lg">Cadastrar Agenda de Horários</h1>
                        <h2 className="text-muted-foreground text-sm">Preencha as informações da agenda do especialista conforme sua disponibilidade de horários</h2>
                    </div>
                    <Button className={"rounded-full hover:bg-primary/90"}
                        size={"icon-lg"}
                        onClick={onClose}>
                        <X />
                    </Button>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <Field id="especialista" label="Especialista" required>
                        {(fieldProps) => (
                            <Select
                                value={formData.especialista?.id_especialista || ""}
                                onValueChange={handleEspecialista}
                            >
                                <SelectTrigger id="especialista" className="w-full">
                                    <SelectValue placeholder="Selecione o especialista da consulta">
                                        {formData.especialista
                                            ? `${formData.especialista.usuario.nome} - ${formData.especialista.especialidade}`
                                            : "Selecione o especialista da consulta"}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {especialistas.map((e) => (
                                        // O value transporta apenas a string única
                                        <SelectItem key={e.id_especialista} value={e.id_especialista}>
                                            {e.usuario.nome} - {e.especialidade}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )
                        }
                    </Field>
                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
                        <Field id="periodo_inicial" label="Período Inicial" required>
                            {(fieldProps) => (
                                <Popover>
                                    <PopoverTrigger
                                        render={
                                            <Button
                                                variant="outline"
                                                data-empty={!formData.periodo_inicio}
                                                className="justify-start text-left font-normal text-md h-11 data-[empty=true]:text-muted-foreground"
                                            />
                                        }
                                    >
                                        {formData.periodo_inicio ? formatDate(formData.periodo_inicio) : <span>Escolha uma data</span>}
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            onSelect={e => (handleDate(e, 'inicio'))}
                                            captionLayout="dropdown" />
                                    </PopoverContent>
                                </Popover>
                            )}
                        </Field>
                        <Field id="periodo" label="Período Final" required>
                            {(fieldProps) => (
                                <Popover>
                                    <PopoverTrigger
                                        render={
                                            <Button
                                                variant="outline"
                                                data-empty={!formData.periodo_final}
                                                className="justify-start text-left font-normal text-md h-11 data-[empty=true]:text-muted-foreground"
                                            />
                                        }
                                    >
                                        {formData.periodo_final ? formatDate(formData.periodo_final) : <span>Escolha uma data</span>}
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar
                                            mode="single"
                                            onSelect={e => (handleDate(e, 'final'))}
                                            captionLayout="dropdown" />
                                    </PopoverContent>
                                </Popover>
                            )}
                        </Field>
                        <Field id="duracao" label="Duração das Consultas">
                            {(fieldProps) => (
                                <Select
                                    value={formData.duracao}
                                    onValueChange={(value) =>
                                        setFormData((prevData) => ({
                                            ...prevData,
                                            duracao: value ? value : '',
                                        }))
                                    }
                                >
                                    <SelectTrigger id="sexo" className="w-full">
                                        <SelectValue placeholder="Selecione o duração" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {duracao.map((e) => (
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
                    <Field id="dias" label="Dias da Semana">
                        {(fieldProps) => (
                            <div className="flex flex-wrap gap-4">
                                {diasSemana.map((dia) => (
                                    <label key={dia.value} className="flex items-center gap-2 text-sm">
                                        <Checkbox
                                            id={dia.dia}
                                            checked={formData.dias_semana?.includes(dia.value)}
                                            onCheckedChange={(checked) => handleDiaSemana(dia.value, checked as boolean)}
                                        />
                                        <span>{dia.label}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </Field>

                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                        <Field id="horario_inicio" label="Horário Inicial" hint="Insira o horário de início do turno">
                            {(fieldProps) => (
                                <Input
                                    {...fieldProps}
                                    inputMode="numeric"
                                    placeholder="00:00"
                                    name="horarioInicio"
                                    value={formData.horarioInicio}
                                    onChange={(e) => setFormData((prevData) => ({ ...prevData, horarioInicio: maskHora(e.target.value) }))}
                                />
                            )}
                        </Field>
                        <Field id="horario_fim" label="Horário Final" hint="Insira o horário de final do turno">
                            {(fieldProps) => (
                                <Input
                                    {...fieldProps}
                                    inputMode="numeric"
                                    placeholder="00:00"
                                    name="horarioFinal"
                                    value={formData.horarioFim}
                                    onChange={(e) => setFormData((prevData) => ({ ...prevData, horarioFim: maskHora(e.target.value) }))}
                                />
                            )}
                        </Field>
                    </div>

                    {erro && (
                        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                            {erro}
                        </p>
                    )}

                    <Button type="submit" size="lg" className="h-18 lg:h-11 w-full text-base">
                        <Save className="h-4 w-4" />
                        Cadastrar Horários
                    </Button>
                </form>
            </div>
        </div>
    )
}
