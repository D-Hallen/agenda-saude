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
import { type DateRange } from "react-day-picker"
import { addDays } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import { maskHora } from '@/lib/masks';

type Especialista = {
    id_especialista: string
    conselho: string
    usuario: {
        nome: string
        especialista: string
    }
    especialidade: string
}

const diasSemana = [
    { dia: "segunda", value: 1, label: "Segunda-Feira" },
    { dia: "terca", value: 2, label: "Terça-Feira" },
    { dia: "quarta", value: 3, label: "Quarta-Feira" },
    { dia: "quinta", value: 4, label: "Quinta-Feira" },
    { dia: "sexta", value: 5, label: "Sexta-Feira" },
]

export function AgendaCalendarioCadastro({ onSuccess, onClose, especialistas }: { onSuccess: () => void; onClose: () => void; especialistas: Especialista[] }) {
    const [loading, setLoading] = useState(false)
    const [erro, setErro] = useState<string | null>(null)
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: new Date(new Date()),
        to: addDays(new Date(new Date()), 15),
    })

    const [formData, setFormData] = useState({
        especialista: '',
        periodo: '',
        horarioInicio: '',
        horarioFim: ''
    })

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setErro(null)
        console.log(formData)
        console.log(dateRange)
    }


    const formatDate = (date: string) => {
        const [ano, mes, dia] = date.split('-')
        return `${dia}/${mes}/${ano}`
    }

    const handlePeriodo = (date: Date | undefined) => {
        if (date) {
            const formattedDate = date.toISOString().split('T')[0] // Formata para YYYY-MM-DD
            setFormData((prevData) => ({
                ...prevData,
                data_nascimento: formattedDate
            }))
        }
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
            <div className="bg-background lg:w-1/2 p-6 rounded-lg shadow-lg" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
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
                                value={formData.especialista ? formData.especialista.usuario.nome + ' - '+formData.especialista.especialidade: ''}
                                onValueChange={(value) =>
                                    setFormData((prevData) => ({
                                        ...prevData,
                                        especialista: value ? value : '',
                                    }))
                                }
                            >
                                <SelectTrigger id="especialista" className="w-full">
                                    <SelectValue placeholder="Selecione o especialista" />
                                </SelectTrigger>
                                <SelectContent>
                                    {especialistas.map((e) => (
                                        <SelectItem key={e.id_especialista} value={e}>
                                            {e.usuario.nome} - {e.especialidade}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )
                        }
                    </Field>
                    <Field id="periodo" label="Período" required>
                        {(fieldProps) => (
                            <Popover>
                                <PopoverTrigger
                                    render={
                                        <Button
                                            variant="outline"
                                            data-empty={!formData.periodo}
                                            className="justify-start text-left font-normal text-md h-11 data-[empty=true]:text-muted-foreground"
                                        />
                                    }
                                >
                                    {formData.periodo ? formatDate(formData.periodo) : <span>Escolha uma data</span>}
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="range"
                                        defaultMonth={dateRange?.from}
                                        selected={dateRange}
                                        onSelect={setDateRange}
                                        numberOfMonths={2}
                                        className="rounded-lg border"
                                    />
                                </PopoverContent>
                            </Popover>
                        )}
                    </Field>
                    <Field id="dias" label="Dias da Semana">
                        {(fieldProps) => (
                            <div className="flex flex-wrap gap-4">
                                {diasSemana.map((dia) => (
                                    <label key={dia.value} className="flex items-center gap-2">
                                        <Checkbox id={dia.dia} />
                                        <span>{dia.label}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </Field>
                    <Field id="horario_inicio" label="Horário Inicial" hint="Insira o horário de início do turno diário">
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
                    <Field id="horario_fim" label="Horário Final" hint="Insira o horário de final do turno diário">
                        {(fieldProps) => (
                            <Input
                                {...fieldProps}
                                inputMode="numeric"
                                placeholder="00:00"
                                name="horarioFinal"
                                value={formData.horarioFim}
                                onChange={(e) => setFormData((prevData) => ({ ...prevData, horarioFim: maskHora(e.target.value)}))}
                            />
                        )}
                    </Field>
                    <Button type="submit" size="lg" className="h-18 lg:h-11 w-full text-base">
                        <Save className="h-4 w-4" />
                        Cadastrar Horários
                    </Button>
                </form>
            </div>
        </div>
    )
}
