import { describe, expect, it } from 'vitest'
import { formatClock } from './format-clock'

describe('formatClock', () => {
	it('writes seconds as minutes and two digit seconds', () => {
		expect([0, 38, 102, 600].map(formatClock)).toEqual(['0:00', '0:38', '1:42', '10:00'])
	})

	it('drops fractions and adds hours past sixty minutes', () => {
		expect([38.9, 3725].map(formatClock)).toEqual(['0:38', '1:02:05'])
	})

	it('treats unknown durations as zero', () => {
		expect([Number.NaN, Number.POSITIVE_INFINITY, -4].map(formatClock)).toEqual(['0:00', '0:00', '0:00'])
	})
})
