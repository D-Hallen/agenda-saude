import { useState, useEffect, useCallback } from 'react'
import { Especialista } from '@/lib/utils' // Ajuste o caminho se necessário

export function useEspecialistas(simples = true, nome = '') {
    const [especialistas, setEspecialistas] = useState<Especialista[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    // O useCallback garante que a função não seja recriada à toa na memória
    const fetchEspecialistas = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const params = new URLSearchParams()
            params.append('simples', String(simples))
            if (nome) params.append('nome', nome)
                
            const response = await fetch(`/api/especialistas?${params.toString()}`)

            if (!response.ok) throw new Error('Erro ao buscar especialistas')

            const data = await response.json()
            setEspecialistas(data?.especialistas || [])
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [simples, nome])

    // Busca automaticamente quando o hook é chamado
    useEffect(() => {
        fetchEspecialistas()
    }, [fetchEspecialistas])

    // Retornamos os dados, os estados e a função caso precise forçar um recarregamento!
    return { especialistas, loading, error, refetch: fetchEspecialistas }
}