import { describe, expect, it } from 'vitest'
import {
	YEAR_PAGE_SIZE,
	cellState,
	isInRange,
	isSameDay,
	isSameMonth,
	monthGrid,
	orderRange,
	pageStep,
	yearPageStart,
} from './calendar-math.js'

describe('monthGrid', () => {
	it('gives six full weeks that start on the chosen weekday', () => {
		const grid = monthGrid(new Date(2024, 2, 1), 1)
		expect(grid).toHaveLength(42)
		expect(grid[0]).toEqual(new Date(2024, 1, 26))
		expect(grid[4]).toEqual(new Date(2024, 2, 1))
		expect(grid[41]).toEqual(new Date(2024, 3, 7))
	})

	it('starts on the first of the month when it falls on the week start', () => {
		const grid = monthGrid(new Date(2024, 8, 1), 0)
		expect(grid[0]).toEqual(new Date(2024, 8, 1))
	})
})

describe('day and month comparison', () => {
	it('compares calendar days and ignores the time', () => {
		expect(isSameDay(new Date(2024, 2, 4, 9), new Date(2024, 2, 4, 23))).toBe(true)
		expect(isSameDay(new Date(2024, 2, 4), new Date(2024, 2, 5))).toBe(false)
		expect(isSameDay(new Date(2024, 2, 4), null)).toBe(false)
	})

	it('compares months across years', () => {
		expect(isSameMonth(new Date(2024, 2, 1), new Date(2024, 2, 31))).toBe(true)
		expect(isSameMonth(new Date(2024, 2, 1), new Date(2023, 2, 1))).toBe(false)
		expect(isSameMonth(new Date(2024, 2, 1), null)).toBe(false)
	})
})

describe('yearPageStart', () => {
	it('aligns the year page to a multiple of the page size', () => {
		expect(YEAR_PAGE_SIZE).toBe(12)
		expect(yearPageStart(new Date(2024, 0, 1))).toBe(2016)
		expect(yearPageStart(new Date(2028, 0, 1))).toBe(2028)
	})
})

describe('pageStep', () => {
	it('pages one month, one year or one year page, in months', () => {
		expect(pageStep('days')).toBe(1)
		expect(pageStep('months')).toBe(12)
		expect(pageStep('years')).toBe(144)
	})
})

describe('isInRange', () => {
	const range = { from: new Date(2024, 2, 4), to: new Date(2024, 2, 8) }

	it('is true strictly between the ends', () => {
		expect(isInRange(new Date(2024, 2, 6), range)).toBe(true)
		expect(isInRange(new Date(2024, 2, 4), range)).toBe(false)
		expect(isInRange(new Date(2024, 2, 8), range)).toBe(false)
	})

	it('is false while the range has no end, or there is no range', () => {
		expect(isInRange(new Date(2024, 2, 6), { from: range.from, to: null })).toBe(false)
		expect(isInRange(new Date(2024, 2, 6), null)).toBe(false)
	})
})

describe('cellState', () => {
	it('ranks selected over in range over today', () => {
		expect(cellState(true, true, true)).toBe('selected')
		expect(cellState(false, true, true)).toBe('inRange')
		expect(cellState(false, true)).toBe('today')
		expect(cellState(false, false)).toBe('idle')
	})
})

describe('orderRange', () => {
	it('puts the earlier date first, whichever was picked first', () => {
		const early = new Date(2024, 2, 4)
		const late = new Date(2024, 2, 8)
		expect(orderRange(early, late)).toEqual({ from: early, to: late })
		expect(orderRange(late, early)).toEqual({ from: early, to: late })
	})
})
