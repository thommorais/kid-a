import { describe, expect, it } from 'vitest'
import { parseLocalizedNumber } from './number'

describe('parseLocalizedNumber', () => {
	it('reads symbols, spaces and the locale separators', () => {
		expect(parseLocalizedNumber('$1,234.50', 'en')).toBe(1234.5)
		expect(parseLocalizedNumber('R$ 1.234,56', 'pt-BR')).toBe(1234.56)
		expect(parseLocalizedNumber('-42', 'en')).toBe(-42)
	})

	it('treats a lone separator that is not a thousands group as the decimal point', () => {
		expect(parseLocalizedNumber('12.5', 'pt-BR')).toBe(12.5)
		expect(parseLocalizedNumber('1,5', 'en')).toBe(1.5)
		expect(parseLocalizedNumber('1,234', 'en')).toBe(1234)
	})

	it('returns null when there is no number', () => {
		expect(parseLocalizedNumber('abc', 'en')).toBeNull()
		expect(parseLocalizedNumber('', 'en')).toBeNull()
	})
})
