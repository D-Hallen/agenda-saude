/**
 * Máscaras de formatação para campos brasileiros.
 * Todas recebem uma string livre e devolvem o valor formatado,
 * ignorando caracteres não numéricos.
 */

export function maskCPF(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export function maskPhone(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1')
}

export function maskCartaoSus(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 15)
    .replace(/(\d{3})(\d)/, '$1 $2')
    .replace(/(\d{4})(\d)/, '$1 $2')
    .replace(/(\d{4})(\d)/, '$1 $2')
}

export function maskCEP(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, '$1-$2')
}

export function maskRegistro(value: string): string {
  const clean = value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8);

  const numeros = clean.slice(0, 6).replace(/\D/g, '');
  const letras = clean.slice(6, 8).replace(/[^a-zA-Z]/g, '').toUpperCase();

  return letras ? `${numeros}-${letras}` : numeros;
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export function maskHora(value:string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 4)
    .replace(/(\d{2})(\d)/, '$1:$2')
}
