# 🏥 Sistema de Gestão e Agendamento para UBS

Aplicação web full-stack desenvolvida para modernizar o fluxo de agendamentos, controle de filas e gestão de atendimentos em Unidades Básicas de Saúde (UBS). O projeto visa eliminar gargalos operacionais da recepção ao consultório, garantindo integridade de dados, acessibilidade e segurança.

> **Nota:** Este sistema foi desenvolvido como Trabalho de Conclusão de Curso (TCC) em Engenharia de Computação e projetado para validação em ambiente real de saúde pública.

---

## 🎯 Funcionalidades Principais

* **Gestão Visual de Agendas:** Visualização diária, semanal e mensal de horários com indicadores claros de status (`Disponível`, `Reservado`, `Concluído`, `Cancelado`).
* **Controle de Perfis e Permissões:** Fluxos dedicados para Recepção/Atendimento, Especialistas (Médicos/Profissionais de Saúde) e Administradores.
* **Prontuário e Fluxo Integrado:** Atualização em tempo real do status da consulta assim que o especialista finaliza o atendimento.
* **Acessibilidade (a11y):** Interface construída com foco em operadores de diferentes perfis, utilizando navegação completa por teclado, atributos ARIA, unidades relativas (`rem`) e estados visuais independentes de cor.
* **Prevenção de Concorrência (Double Booking):** Garantia de que dois operadores não reservem o mesmo horário simultaneamente.

---

## 🛠️ Stack Tecnológica

* **Front-end:** [Next.js](https://nextjs.org/) (App Router), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
* **Estilização & UI:** [Tailwind CSS](https://tailwindcss.com/), [Shadcn/UI](https://ui.shadcn.com/) (Radix UI), [Lucide Icons](https://lucide.dev/)
* **Back-end & ORM:** Next.js Route Handlers, [Prisma ORM v7](https://www.prisma.io/) (com `@prisma/adapter-pg`)
* **Banco de Dados & Infra:** [PostgreSQL](https://www.postgresql.org/) hospedado no [Supabase](https://supabase.com/) e deploy na [Vercel](https://vercel.com/)
* **Validação & Segurança:** [Zod](https://zod.dev/), Autenticação JWT (Bearer Tokens), Criptografia com `bcryptjs` e Row Level Security (RLS)

---

## 🏗️ Arquitetura e Decisões Técnicas

### Controle de Concorrência
Para mitigar condições de corrida (*Race Conditions*) durante agendamentos simultâneos na recepção, o sistema utiliza as garantias ACID do PostgreSQL através de **atualizações atômicas condicionais** no Prisma (`where: { id_agenda, status: 'DISPONIVEL' }`) e bloqueio a nível de linha (*Row-Level Locking*).

### Segurança de Dados
* Senhas armazenadas com hash criptográfico (`bcrypt`).
* Políticas de **Row Level Security (RLS)** ativadas no Supabase para bloquear acessos externos não autorizados via Data APIs públicas, restringindo a manipulação de dados exclusivamente ao servidor Next.js autenticado.

---

## 🚀 Como Executar Localmente

### Pré-requisitos
* [Node.js](https://nodejs.org/) (v20 ou superior)
* Banco de dados PostgreSQL (local via Docker ou instância na nuvem)

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone [https://github.com/D-Hallen/agenda-saude.git](https://github.com/D-Hallen/agenda-saude.git)
   cd agenda-saude
