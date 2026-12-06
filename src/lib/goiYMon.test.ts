import { describe, expect, it } from 'vitest'
import { buaTheoGio } from './goiYMon'

describe('buaTheoGio', () => {
  it.each([
    [6, 'sang'],
    [9, 'sang'],
    [10, 'trua'],
    [13, 'trua'],
    [15, 'phu'],
    [18, 'toi'],
    [21, 'phu'],
    [2, 'phu'],
  ])('%i giờ là bữa %s', (gio, bua) => expect(buaTheoGio(gio)).toBe(bua))
})
