import type { Metadata } from 'next'


export const metadata: Metadata = {
  title: 'Painel de Especialistas',
  description: 'Gestão de cadastros e agendamentos da Unidade Básica de Saúde.',
}

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
