import { describe, expect, it } from 'vitest'
import { atLeast, cellsOf, countOf, gridOf, toneOf, unit } from './settings'

describe('settings helpers', () => {
	it('maps appearance to a tone', () => {
		expect(toneOf('light')).toBe(0)
		expect(toneOf('dark')).toBe(1)
	})

	it('keeps a value between 0 and 1', () => {
		expect(unit(-0.5)).toBe(0)
		expect(unit(0.4)).toBe(0.4)
		expect(unit(3)).toBe(1)
	})

	it('rounds a count and never goes under the minimum', () => {
		expect(countOf(4.6)).toBe(5)
		expect(countOf(0)).toBe(1)
		expect(countOf(-3, 0)).toBe(0)
	})

	it('builds a grid of whole cells', () => {
		expect(gridOf(17.4, 0)).toEqual([17, 1])
		expect(cellsOf([4, 5])).toBe(20)
	})

	it('raises a value to a floor', () => {
		expect(atLeast(-1, 0)).toBe(0)
		expect(atLeast(2, 0)).toBe(2)
	})
})
