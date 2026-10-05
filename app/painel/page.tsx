import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

// Serviços (Back-end)
import { buscarPerfilPaciente } from '@/services/paciente'
import { buscarProximaConsultaPaciente, buscarHistoricoPaciente } from '@/services/agendamento'
import DashboardPaciente from '@/components/painel/dashboard/dashboard-pacientes';
import DashboardAdmin from '@/components/painel/dashboard/dashboard-admins';
import { buscarEstatisticasDoDia, buscarFilaDoDia, buscarMedicosDoDia } from '@/services/administrador';
import { buscarPainelEspecialista } from '@/services/especialista';
import DashboardEspecialista from '@/components/painel/dashboard/dashboard-especialistas';

// Componentes Visuais (Front-end)

const normalizarDataHora = (dataHora: Date | string) => new Date(dataHora).toISOString();

export default async function PainelPage() {
  // 1. Identifica o usuário via Middleware
  const headersList = await headers()
  const userRole = headersList.get('x-user-role')
  const idUsuario = headersList.get('x-user-id')

  if (!idUsuario || !userRole) {
    redirect('/login') // Se não estiver logado, manda para o login
  }

  // FLUXO DO PACIENTE
  if (userRole === 'PACIENTE') {
    const paciente = await buscarPerfilPaciente(idUsuario)

    if (!paciente) {
      return <div className="p-6 text-red-500">Erro: Perfil de paciente não localizado.</div>
    }

    // Busca os dados simultaneamente (melhora a performance)
    const [proximaConsulta, historico] = await Promise.all([
      buscarProximaConsultaPaciente(paciente.id_paciente),
      buscarHistoricoPaciente(paciente.id_paciente)
    ])

    const proximaConsultaNormalizada = proximaConsulta
      ? {
          ...proximaConsulta,
          data_hora: normalizarDataHora(proximaConsulta.data_hora)
        }
      : null

    const historicoNormalizado = historico?.map((consulta) => ({
      ...consulta,
      data_hora: normalizarDataHora(consulta.data_hora)
    })) ?? []

    // Renderiza a tela do paciente passando os dados como Props
    return (
      <DashboardPaciente
        nomePaciente={paciente.usuario.nome}
        proximaConsulta={proximaConsultaNormalizada}
        historico={historicoNormalizado}
      />
    )
  }

  // FLUXO DO ESPECIALISTA
  if (userRole === 'ESPECIALISTA') {
    const dadosPainel = await buscarPainelEspecialista(idUsuario)

    if (!dadosPainel) {
      return <div className="p-6">Erro: Perfil de médico não localizado.</div>
    }
    return <DashboardEspecialista
      agendas={dadosPainel.agendas}
      medicoNome={dadosPainel.medicoNome}
      metricas={dadosPainel.metricas}
    />
  }

  // FLUXO DO ADMINISTRADOR / RECEPÇÃO
  if (userRole === 'ADMINISTRADOR') {
    const [estatisticas, medicosPlantao, filaHoje] = await Promise.all([
      buscarEstatisticasDoDia(),
      buscarMedicosDoDia(),
      buscarFilaDoDia()
    ])
    return <DashboardAdmin
      estatisticas={estatisticas}
      especialistasPlantao={medicosPlantao}
      filaHoje={filaHoje}
    />
  }

  // Fallback caso o cargo não seja reconhecido
  return <div className="p-6">Acesso negado ou cargo inválido.</div>
}