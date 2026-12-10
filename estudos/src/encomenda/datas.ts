/** "2027-01-04" → "4 de jan" */
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export function dataBonita(dia: string): string {
  const [, m, d] = dia.split("-").map(Number);
  return `${d} de ${MESES[(m ?? 1) - 1]}`;
}
