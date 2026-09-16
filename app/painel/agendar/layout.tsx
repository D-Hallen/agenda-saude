import { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Agendamento de Consulta',
  description: 'Agende sua consulta com um de nossos especialistas.',
}

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}