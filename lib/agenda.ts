import { Agenda, Agendamento, Especialista } from "./utils";

export function chaveData(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`
}

export function mesmaData(a: Date, b: Date) {
  return chaveData(a) === chaveData(b)
}

export function adicionarDias(d: Date, n: number) {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export function adicionarMeses(d: Date, n: number) {
  const r = new Date(d)
  r.setMonth(r.getMonth() + n)
  return r
}

/** Segunda-feira da semana que contém a data. */
export function inicioSemana(d: Date) {
  const r = new Date(d)
  const dia = r.getDay() // 0 (Dom) … 6 (Sáb)
  const diff = dia === 0 ? -6 : 1 - dia
  r.setDate(r.getDate() + diff)
  r.setHours(0, 0, 0, 0)
  return r
}

/** Dias úteis (segunda a sexta) da semana que contém a data. */
export function diasUteisDaSemana(d: Date) {
  const inicio = inicioSemana(d)
  return Array.from({ length: 5 }, (_, i) => adicionarDias(inicio, i))
}

/** Matriz de semanas (Dom–Sáb) que cobre todo o mês da data informada. */
export function gradeDoMes(d: Date) {
  const primeiro = new Date(d.getFullYear(), d.getMonth(), 1)
  const inicioGrade = adicionarDias(primeiro, -primeiro.getDay())
  const semanas: Date[][] = []
  let cursor = inicioGrade
  for (let s = 0; s < 6; s++) {
    const semana = Array.from({ length: 7 }, (_, i) => adicionarDias(cursor, i))
    semanas.push(semana)
    cursor = adicionarDias(cursor, 7)
  }
  return semanas
}

export function ehFimDeSemana(d: Date) {
  if (!d) return -1
  const dia = d.getDay()
  return dia === 0 || dia === 6
}

export function formatarHora(h: number) {
  return `${String(h).padStart(2, '0')}:00`
}

export const horarios = [7, 8, 9, 10, 11, 13, 14, 15, 16, 17]
export const nomesDiasCurto = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

/* ----------------------------- Funções de filtro ----------------------------- */

/** Filtra agendamentos por especialista. */
export function filtrarPorEspecialista(
  agendamentos: Agendamento[],
  idEspecialista: string | 'todos',
) {
  if (idEspecialista === 'todos') return agendamentos
  return agendamentos.filter((a) => a.agenda.id_especialista === idEspecialista)
}

/** Filtra agendamentos por data. */
export function filtrarPorData(agendamentos: Agendamento[], data: Date) {
  return agendamentos.filter((a) => {
    const dataAgenda = new Date(a.agenda.data_hora)
    return mesmaData(dataAgenda, data)
  })
}

/** Filtra agendamentos por range de datas. */
export function filtrarPorRange(agendamentos: Agendamento[], dataInicio: Date, dataFim: Date) {
  return agendamentos.filter((a) => {
    const dataAgenda = new Date(a.agenda.data_hora)
    return dataAgenda >= dataInicio && dataAgenda <= dataFim
  })
}

/* ----------------------------- Resumos ----------------------------- */

/** Total de horários ocupados e vagos em um dia. */
export function resumoDia(
  agendamentos: Agendamento[],
  agendas: Agenda[],
  data: Date,
  especialistas: Especialista[],
  filtroEspecialista: string | 'todos',
) {
  if (ehFimDeSemana(data)) return { ocupados: 0, vagos: 0, total: 0 }

  const agendamentosDodia = filtrarPorData(agendamentos, data)
  const agendamentosFiltrados = filtrarPorEspecialista(agendamentosDodia, filtroEspecialista)

  const idsEspecialistas =
    filtroEspecialista === 'todos'
      ? especialistas.map((e) => e.id_especialista)
      : [filtroEspecialista]

  const ocupados = agendamentosFiltrados.length
  const total = idsEspecialistas.length * horarios.length
  const vagos = total - ocupados

  return { ocupados, vagos, total }
}

/** Agendamentos de uma célula (dia + hora) com filtro por especialista. */
export function celulaSemana(
  agendamentos: Agendamento[],
  data: Date,
  hora: number,
  filtroEspecialista: string | 'todos',
  especialistas: Especialista[],
) {
  const agendamentosDodia = filtrarPorData(agendamentos, data)
  const agendamentosFiltrados = agendamentosDodia.filter((a) => {
    const dataAgenda = new Date(a.agenda.data_hora)
    return (
      dataAgenda.getHours() === hora &&
      (filtroEspecialista === 'todos' ||
        a.agenda.id_especialista === filtroEspecialista)
    )
  })

  const idsEspecialistas =
    filtroEspecialista === 'todos'
      ? especialistas.map((e) => e.id_especialista)
      : [filtroEspecialista]

  const ocupados = agendamentosFiltrados
  const vagos = idsEspecialistas.length - ocupados.length

  return { ocupados, vagos }
}

/** Mapa de cores para cada especialista (para visual no calendário). */
export function mapaCoresEspecialistas(especialistas: Especialista[]): Record<string, string> {
  const cores = [
    'bg-[var(--chart-1)]',
    'bg-[var(--chart-2)]',
    'bg-[var(--chart-3)]',
    'bg-[var(--chart-4)]',
  ]
  const mapa: Record<string, string> = {}
  especialistas.forEach((e, idx) => {
    mapa[e.id_especialista] = cores[idx % cores.length]
  })
  return mapa
}

/** Iniciais do especialista para exibição compacta. */
export function iniciaisEspecialista(nome: string): string {
  return nome
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}
