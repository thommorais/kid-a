import { describe, expect, it } from 'vitest'
import { datePlaceholder, parseDate } from './parse-date'

describe('parseDate', () => {
	it('reads ISO dates', () => {
		expect(parseDate('2024-01-15')).toEqual(new Date(2024, 0, 15))
	})

	it('follows the locale order', () => {
		expect(parseDate('01/15/2024', 'en')).toEqual(new Date(2024, 0, 15))
		expect(parseDate('15/01/2024', 'pt-BR')).toEqual(new Date(2024, 0, 15))
	})

	it('accepts other separators and two digit years', () => {
		expect(parseDate('15.1.24', 'pt-BR')).toEqual(new Date(2024, 0, 15))
		expect(parseDate('1 15 2024', 'en')).toEqual(new Date(2024, 0, 15))
	})

	it('rejects impossible dates and noise', () => {
		expect(parseDate('02/31/2024', 'en')).toBeNull()
		expect(parseDate('13/01/2024', 'en')).toBeNull()
		expect(parseDate('hello', 'en')).toBeNull()
		expect(parseDate('', 'en')).toBeNull()
	})

	it('builds a placeholder from the locale', () => {
		expect(datePlaceholder('en')).toBe('mm/dd/yyyy')
		expect(datePlaceholder('pt-BR')).toBe('dd/mm/yyyy')
	})
})
