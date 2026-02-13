import { describe, it, expect } from 'vitest'
import { formatBtc, parseNumberSafe } from '../lib/format'

describe('format', () => {
  it('formats btc with 8 decimals', () => {
    expect(formatBtc(1)).toBe('1.00000000 BTC')
  })

  it('parses pt-BR numbers', () => {
    expect(parseNumberSafe('1.234,56')).toBeCloseTo(1234.56)
  })
})
