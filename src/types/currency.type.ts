export type AwesomeLastResponse = Record<
  string,
  {
    code: string
    codein: string
    name: string
    high: string
    low: string
    varBid: string
    pctChange: string
    bid: string
    ask: string
    timestamp: string
    create_date: string
  }
>

export type CurrencyMap = Record<string, string>
