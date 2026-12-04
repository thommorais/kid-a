import { describe, expect, it } from 'vitest'
import { parseRatio } from './aspect-ratio'

describe('parseRatio', () => {
	it('takes a number as it is', () => {
		expect(parseRatio(1.5)).toBe(1.5)
	})

	it('reads width and height written with a slash or a colon', () => {
		expect(parseRatio('16/9')).toBeCloseTo(16 / 9)
		expect(parseRatio('4 : 3')).toBeCloseTo(4 / 3)
	})

	it('reads a number written as text', () => {
		expect(parseRatio('2')).toBe(2)
	})

	it('falls back to a square for a value it cannot use', () => {
		expect(parseRatio(undefined)).toBe(1)
		expect(parseRatio(0)).toBe(1)
		expect(parseRatio(-2)).toBe(1)
		expect(parseRatio('wide' as `${number}/${number}`)).toBe(1)
		expect(parseRatio('16/0')).toBe(1)
	})
})
