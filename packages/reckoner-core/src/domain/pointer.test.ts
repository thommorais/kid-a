import { describe, expect, it } from 'vitest'
import { easeToward, hasArrived, isInside, toDevicePixels } from './pointer'

const rect = { left: 10, top: 20, width: 100, height: 50 }

describe('pointer math', () => {
	it('tells whether a point is over a rect, edges included', () => {
		expect(isInside(rect, { x: 10, y: 20 })).toBe(true)
		expect(isInside(rect, { x: 110, y: 70 })).toBe(true)
		expect(isInside(rect, { x: 111, y: 40 })).toBe(false)
	})

	it('maps a client point to device pixels from the top left', () => {
		expect(toDevicePixels(rect, { width: 200, height: 100 }, { x: 60, y: 45 })).toEqual({ x: 100, y: 50 })
	})

	it('moves toward the goal without overshooting', () => {
		const next = easeToward({ x: 0, y: 0 }, { x: 100, y: 0 }, 0.05)
		expect(next.x).toBeGreaterThan(0)
		expect(next.x).toBeLessThan(100)
		expect(next.y).toBe(0)
	})

	it('caps a stalled frame so the pointer does not jump', () => {
		const capped = easeToward({ x: 0, y: 0 }, { x: 100, y: 0 }, 5)
		const atCap = easeToward({ x: 0, y: 0 }, { x: 100, y: 0 }, 0.1)
		expect(capped).toEqual(atCap)
	})

	it('counts half a pixel as arrived', () => {
		expect(hasArrived({ x: 0, y: 0 }, { x: 0.4, y: 0 })).toBe(true)
		expect(hasArrived({ x: 0, y: 0 }, { x: 0.6, y: 0 })).toBe(false)
	})
})
