'use client'

import * as React from 'react'
import { Menu } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Sidebar } from '@/components/painel/sidebar'


import {useAuth} from '../../contexts/AuthContext'

export function PainelShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const {user, isLoading} = useAuth()

  return (
    <div className="flex min-h-dvh bg-background">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior — visível principalmente no mobile */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur lg:px-8">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-label="Abrir menu de navegação"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-5" />
          </Button>

          <div className="flex flex-1 flex-col">
            <span className="text-xs text-muted-foreground">UBS Central — Distrito Norte</span>
            <span className="text-sm font-semibold text-foreground">Painel Administrativo</span>
          </div>

          <div className="flex items-center gap-3">
            {isLoading || !user ? (<p>Carregando Perfil</p>) : (
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-foreground">Bem vindo, {user?.nome.split(" ")[0]}</p>
                <p className="text-xs text-muted-foreground">{user?.tipo_usuario}</p>
              </div>
            )}
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              {isLoading || !user ? 'U' : user?.nome.split(" ")[0].charAt(0).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
