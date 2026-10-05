import { useState, useEffect, useCallback } from 'react'
import { Paciente } from '@/lib/utils'

export function usePacientes(simples = true, nome = '') {
    const [pacientes, setPacientes] = useState<Paciente[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const fetchPacientes = useCallback(async () => {
        try {
            setLoading(true)

            const params = new URLSearchParams()
            params.append('simples', String(simples))
            if (nome) params.append('nome', nome)
                
            const response = await fetch(`/api/pacientes?${params.toString()}`)

            if (!response.ok) throw new Error('Erro ao buscar pacientes')

            const data = await response.json()
            setPacientes(data?.pacientes || [])
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [simples,nome])

    useEffect(() => {
        fetchPacientes()
    }, [fetchPacientes])

    return { pacientes, loading, error, refetch: fetchPacientes }
}