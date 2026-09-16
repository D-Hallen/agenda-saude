export type Especialista = {
  id: string
  nome: string
  especialidade: string
  /** Classe de cor de fundo (token de tema) usada para identificar o profissional. */
  cor: string
  /** Iniciais para exibição compacta. */
  iniciais: string
}

export const especialistas: Especialista[] = [
  {
    id: 'ana',
    nome: 'Dra. Ana Ribeiro',
    especialidade: 'Clínica Geral',
    cor: 'bg-[var(--chart-1)]',
    iniciais: 'AR',
  },
  {
    id: 'carlos',
    nome: 'Dr. Carlos Mendes',
    especialidade: 'Pediatria',
    cor: 'bg-[var(--chart-2)]',
    iniciais: 'CM',
  },
  {
    id: 'beatriz',
    nome: 'Dra. Beatriz Souza',
    especialidade: 'Ginecologia',
    cor: 'bg-[var(--chart-3)]',
    iniciais: 'BS',
  },
  {
    id: 'paulo',
    nome: 'Dr. Paulo Lima',
    especialidade: 'Cardiologia',
    cor: 'bg-[var(--chart-4)]',
    iniciais: 'PL',
  },
]

export function especialistaPorId(id: string) {
  return especialistas.find((e) => e.id === id)
}

/** Horários de atendimento (pausa para almoço às 12h). */
export const horarios = [7, 8, 9, 10, 11, 13, 14, 15, 16, 17]

export const nomesDiasCurto = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const pacientes = [
  'João da Silva',
  'Maria Oliveira',
  'Antônio Pereira',
  'Francisca Santos',
  'José Souza',
  'Ana Costa',
  'Carlos Rodrigues',
  'Luiza Almeida',
  'Pedro Lima',
  'Sofia Fernandes',
  'Miguel Araújo',
  'Helena Ribeiro',
]

/* ----------------------------- Utilitários de data ----------------------------- */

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
  const dia = d.getDay()
  return dia === 0 || dia === 6
}

export function formatarHora(h: number) {
  return `${String(h).padStart(2, '0')}:00`
}

/* ----------------------------- Dados de agendamento ----------------------------- */

function hash(str: string) {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

export type Agendamento = {
  paciente: string
}

/**
 * Retorna o agendamento (determinístico) de um horário para um especialista,
 * ou null quando o horário está vago. Não há atendimento em fins de semana.
 */
export function agendamentoDe(
  data: Date,
  hora: number,
  especialistaId: string,
): Agendamento | null {
  if (ehFimDeSemana(data)) return null
  const h = hash(`${chaveData(data)}-${hora}-${especialistaId}`)
  if (h % 100 < 55) {
    return { paciente: pacientes[h % pacientes.length] }
  }
  return null
}

export type IdEspecialistaFiltro = string | 'todos'

function idsSelecionados(filtro: IdEspecialistaFiltro) {
  return filtro === 'todos' ? especialistas.map((e) => e.id) : [filtro]
}

/** Total de horários ocupados e vagos em um dia, para o filtro selecionado. */
export function resumoDia(data: Date, filtro: IdEspecialistaFiltro) {
  if (ehFimDeSemana(data)) return { ocupados: 0, vagos: 0, total: 0 }
  const ids = idsSelecionados(filtro)
  let ocupados = 0
  for (const id of ids) {
    for (const h of horarios) {
      if (agendamentoDe(data, h, id)) ocupados++
    }
  }
  const total = ids.length * horarios.length
  return { ocupados, vagos: total - ocupados, total }
}

/** Agendamentos de uma célula (dia + hora) para o filtro, com dados do especialista. */
export function celulaSemana(data: Date, hora: number, filtro: IdEspecialistaFiltro) {
  const ids = idsSelecionados(filtro)
  const ocupados = ids
    .map((id) => ({ especialista: especialistaPorId(id)!, agendamento: agendamentoDe(data, hora, id) }))
    .filter((x): x is { especialista: Especialista; agendamento: Agendamento } =>
      Boolean(x.agendamento),
    )
  return { ocupados, vagos: ids.length - ocupados.length }
}
