import { describe, expect, it } from 'vitest'
import { formatDuration, minutesBetween } from './time'

describe('time helpers', () => {
	it('measures the minutes between two times, wrapping past midnight', () => {
		expect(minutesBetween('09:00', '11:30')).toBe(150)
		expect(minutesBetween('22:00', '06:00')).toBe(480)
		expect(minutesBetween('08:15', '08:15')).toBe(0)
	})

	it('rejects missing or impossible times', () => {
		expect(minutesBetween('', '10:00')).toBeNull()
		expect(minutesBetween('25:00', '10:00')).toBeNull()
		expect(minutesBetween('10:60', '11:00')).toBeNull()
	})

	it('formats a duration', () => {
		expect(formatDuration(150)).toBe('2h 30m')
		expect(formatDuration(45)).toBe('45m')
		expect(formatDuration(120)).toBe('2h')
		expect(formatDuration(0)).toBe('0m')
	})
})
