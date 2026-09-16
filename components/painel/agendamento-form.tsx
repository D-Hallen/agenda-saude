'use client'

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { LogIn } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/field';
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";

interface PacienteResponse {
  pacientes: []
}
interface EspecialistaResponse {
  especialistas: []
}


const formatDate = (date: string) => {
  const [ano, mes, dia] = date.split('-')
  return `${dia}/${mes}/${ano}`
}

export function AgendamentoForm() {
  const router = useRouter()

  const [formData, setFormData] = useState({
    nome: '',
    sexo: '',
  })

  const camposObrigatorios = [
    { key: 'nome', label: 'Nome' },
    { key: 'sexo', label: 'Sexo' },
  ]

  const [erro, setErro] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [pacientes, setPacientes] = useState([])
  const [especialistas, setEspecialistas] = useState([])
  const [error, setError] = useState('')
  const [pacienteSearchTerm, setPacienteSearchTerm] = useState('')
  const [especialistaSearchTerm, setEspecialistaSearchTerm] = useState('')

  const { user } = useAuth()


  const fetchPacientes = async (search: string = pacienteSearchTerm) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({ search });
      if (search) params.append('nome', search);
      const response = await fetch(`/api/pacientes?simples=true&${params.toString()}`)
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

  const fetchEspecialistas = async (search: string = especialistaSearchTerm) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({ search });
      if (search) params.append('nome', search);
      const response = await fetch(`/api/especialistas?${params.toString()}`)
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

  useEffect(() => {
    fetchPacientes()
    fetchEspecialistas()
  }, [])






  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }))
  }


  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErro(null)
    setLoading(true)

    const campoVazio = camposObrigatorios.find(({ key }) => {
      const valor = String(formData[key as keyof typeof formData] ?? '').trim()
      return valor === ''
    })

    if (campoVazio) {
      setErro(`O campo "${campoVazio.label}" é obrigatório.`)
      return
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()
      if (!response.ok || data.error) {
        setErro(data.error || 'Ocorreu um erro ao criar a conta.' + (data.message ? ` Detalhes: ${data.message}` : ''))
        return
      }

      alert('Conta criada com sucesso! Você será redirecionado para a página de login.')
      setErro(null)

      router.push('/login')
    } catch (error) {
      setErro('Ocorreu um erro ao criar a conta. Tente novamente.' + (error instanceof Error ? ` Detalhes: ${error.message}` : ''))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 ">
      <Field id="nome" label="Nome" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            inputMode="text"
            autoComplete="name"
            placeholder="Digite seu nome completo"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
          />
        )}

      </Field>


      {erro && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {erro}
        </p>
      )}


      <Button type="submit" size="lg" className="h-18 lg:h-11 w-full text-base">
        <LogIn className="size-5" />
        Cadastrar
      </Button>

    </form>
  )
}
