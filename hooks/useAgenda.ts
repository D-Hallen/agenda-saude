import { useState, useEffect, useCallback } from 'react'
import { Agenda } from '@/lib/utils'

export function useAgendas(idEspecialista?: string | null) {
  const [agendas, setAgendas] = useState<Agenda[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchAgendas = useCallback(async () => {
    try {
      setLoading(true)
      const query = idEspecialista ? `?id_especialista=${idEspecialista}` : ''
      const response = await fetch(`/api/agendas${query}`)
      
      if (!response.ok) throw new Error('Erro ao buscar agendas')
      
      const data = await response.json()
      setAgendas(data?.agendas || [])
    } catch (err: any) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [idEspecialista])

  useEffect(() => {
    fetchAgendas()
  }, [fetchAgendas]) // Sempre que o idEspecialista mudar, ele busca de novo automaticamente!

  return { agendas, loading, error, refetch: fetchAgendas }
}