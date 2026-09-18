import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export const convertDateTime = (dataIso: Date | string) => {
    if (!dataIso) return '-';

    const data = typeof dataIso === 'string' ? new Date(dataIso) : dataIso;

    if (isNaN(data.getTime())) return 'Data/Hora inválida';

    const diaSemana = data.toLocaleDateString('pt-BR', {
      timeZone: 'UTC',
      weekday: 'long',
    });

    // Capitaliza a primeira letra do dia da semana (ex: "Quarta-feira")
    const diaSemanaFormatado = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);

    // Formata a data e a hora (ex: "16/09/2026 às 15:30")
    const dataEHora = data.toLocaleString('pt-BR', {
      timeZone: 'UTC',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(', ', ' às ');

    return `${diaSemanaFormatado}, ${dataEHora}`;
  }