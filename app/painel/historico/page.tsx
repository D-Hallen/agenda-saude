import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { buscarHistoricoCompleto } from '@/services/historico'
import { buscarPerfilPaciente } from '@/services/paciente'
import HistoricoVisualizacao from '@/components/historico-visualizacao';

type Props = {
  searchParams: { paciente?: string }
}

export default async function HistoricoPage({ searchParams }: Props) {
  const headersList = await headers()
  const userRole = headersList.get('x-user-role')
  const idUsuario = headersList.get('x-user-id')

  if (!idUsuario) redirect('/login')

  let idPacienteAlvo = ''
  let nomePacienteAlvo = ''

  // Se for PACIENTE, ele só pode ver o próprio histórico
  if (userRole === 'PACIENTE') {
    const paciente = await buscarPerfilPaciente(idUsuario)
    if (!paciente) return <div className="p-6 text-destructive">Perfil não encontrado.</div>
    
    idPacienteAlvo = paciente.id_paciente
    nomePacienteAlvo = paciente.usuario.nome
  } 
  
  // Se for ESPECIALISTA/ADMIN, ele precisa informar o ID na URL
  else if (userRole === 'ESPECIALISTA' || userRole === 'ADMINISTRADOR') {
    if (!searchParams.paciente) {
      return (
        <div className="p-6">
          <h2 className="text-xl font-bold">Nenhum paciente selecionado</h2>
          <p className="text-muted-foreground">Volte à lista de pacientes e selecione um perfil para ver o histórico.</p>
        </div>
      )
    }

    // Busca o nome do paciente alvo para mostrar no topo da tela
    const pacienteAlvo = await prisma.paciente.findUnique({
      where: { id_paciente: searchParams.paciente },
      include: { usuario: { select: { nome: true } } }
    })

    if (!pacienteAlvo) return <div className="p-6 text-destructive">Paciente não encontrado no sistema.</div>

    idPacienteAlvo = pacienteAlvo.id_paciente
    nomePacienteAlvo = pacienteAlvo.usuario.nome
  }

  // Com o ID resolvido e autorizado, busca o histórico completo
  const historico = await buscarHistoricoCompleto(idPacienteAlvo)

  return (
    <HistoricoVisualizacao 
      historico={historico} 
      nomePaciente={nomePacienteAlvo} 
      userRole={userRole!} 
    />
  )
}