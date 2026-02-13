import { awesomeApi } from '../../lib/http'
import type { AwesomeLastResponse, CurrencyMap } from '../../types/currency.type'

export async function fetchCurrencyMap(): Promise<CurrencyMap> {
  const response = await awesomeApi.get<CurrencyMap>('/json/available/uniq')
  return response.data
}

export async function fetchBtcRate(target: string): Promise<number> {
  const pair = `BTC-${target}`
  const response = await awesomeApi.get<AwesomeLastResponse>(`/json/last/${pair}`)
  const first = Object.values(response.data)[0]
  if (!first) throw new Error('Resposta inválida da API de câmbio')
  const bid = Number(first.bid)
  if (!Number.isFinite(bid)) throw new Error('Cotação inválida')
  return bid
}
