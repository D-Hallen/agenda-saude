import type { Metadata } from 'next'

import { PainelShell } from '@/components/painel/painel-shell'

export const metadata: Metadata = {
  title: 'Painel Administrativo — AgendaUBS',
  description: 'Gestão de cadastros e agendamentos da Unidade Básica de Saúde.',
}

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return <PainelShell>{children}</PainelShell>
}
