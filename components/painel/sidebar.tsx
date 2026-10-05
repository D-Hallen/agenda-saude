'use client'

import * as React from 'react'
import {
  CalendarDays,
  ClipboardPlus,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Stethoscope,
  UserCog,
  Users,
} from 'lucide-react'
import Link from 'next/link'

import { cn } from '@/lib/utils'
import { useAuth } from '../../contexts/AuthContext'
import { usePathname } from 'next/navigation';
import { PacienteEditModal } from './modal/paciente-edit-modal';
import { EspecialistaEditModal } from './modal/especialista-edit-modal';
import { AdministradorEditModal } from './modal/administrador-edit-modal';


const navItems = [
  { label: 'Painel', href: '/painel', icon: LayoutDashboard, level: 1 },
  { label: 'Novo Agendamento', href: '/painel/agendar', icon: ClipboardPlus, level: 1 },
  { label: 'Agendas', href: '/painel/agendamentos', icon: CalendarDays, level: 2 },
  { label: 'Pacientes', href: '/painel/pacientes', icon: Users, level: 3 },
  { label: 'Especialistas', href: '/painel/especialistas', icon: Stethoscope, level: 3 },
  { label: 'Administradores', href: '/painel/administradores', icon: UserCog, level: 3 },
]

export function Sidebar({
  open,
  onNavigate,
}: {
  open: boolean
  onNavigate?: () => void
}) {
  const { logout, user } = useAuth()
  const [modalOpen, setModalOpen] = React.useState(false)
  const pathname = usePathname()

  const getNavItems = () => {
    if (!user) return []

    if (user.tipo_usuario === "ADMINISTRADOR") {
      return navItems
    }

    const maxLevel = user.tipo_usuario === "ESPECIALISTA" ? 2 : 1
    return navItems.filter((item) => item.level <= maxLevel)
  }

  const visibleNavItems = getNavItems()

  return (
    <>
      {
        modalOpen && user?.tipo_usuario === "PACIENTE" && (
          <PacienteEditModal
            pacienteId={user.roleId}
            onClose={() => {
              setModalOpen(false)
            }}
            sidebar = {true}
          />
        )
      }
      {
        modalOpen && user?.tipo_usuario === "ESPECIALISTA" && (
          <EspecialistaEditModal
            especialistaId={user.roleId}
            onClose={() => {
              setModalOpen(false)
            }}
            sidebar= {true}
          />
        )
      }
      {
        modalOpen && user?.tipo_usuario === "ADMINISTRADOR" && (
          <AdministradorEditModal
            administradorId={user.roleId}
            onClose={() => {
              setModalOpen(false)
            }}
            sidebar={true}
          />
        )
      }

      {open && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={onNavigate}
          className="fixed inset-0 z-30 bg-foreground/50 lg:hidden"
        />
      )}

      <aside
        aria-label="Menu principal"
        className={cn(
          'fixed top-0 h-screen inset-y-0 left-0 z-40 flex w-72 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-200 lg:sticky lg:z-auto lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center gap-3 px-6 py-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
            <HeartPulse className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-semibold">CronoMed</span>
          </div>
        </div>

        <nav aria-label="Navegação do painel" className="flex-1 px-3 py-2">
          <ul className="flex flex-col gap-1">
            {visibleNavItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={pathname === item.href ? 'page' : 'false'}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-sidebar-ring focus-visible:outline-none',
                    pathname === item.href
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                  )}
                >
                  <item.icon className="size-5 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <button className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring focus-visible:outline-none w-full"
            onClick={() =>  setModalOpen(true)}>
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {user?.nome.split(" ")[0].charAt(0).toUpperCase()}
            </span>
            <span className="flex flex-col items-start">
              <span className="text-sm font-medium text-sidebar-foreground">{user?.nome.split(" ")[0]}</span>
              <span className="text-xs text-sidebar-foreground/80">{user?.tipo_usuario}</span>
            </span>
          </button>
          <Link
            href="/login"
            onClick={logout}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring focus-visible:outline-none"
          >
            <LogOut className="size-5" aria-hidden="true" />
            Sair
          </Link>
        </div>
      </aside>
    </>
  )
}
