export function formatBtc(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return `${value.toFixed(8)} BTC`
}

export function formatCurrency(value: number, currencyCode: string): string {
  if (!Number.isFinite(value)) return '—'

  try {
    const fmt = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 2,
    })
    return fmt.format(value)
  } catch {
    const fmt = new Intl.NumberFormat('pt-BR', {
      maximumFractionDigits: 2,
    })
    return `${currencyCode} ${fmt.format(value)}`
  }
}

export function parseNumberSafe(input: unknown): number {
  if (typeof input === 'number') return input
  if (typeof input === 'string') {
    const normalized = input.replaceAll('.', '').replace(',', '.').trim()
    const n = Number(normalized)
    return Number.isFinite(n) ? n : Number.NaN
  }
  return Number.NaN
}
