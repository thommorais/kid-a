import { describe, expect, it } from 'vitest'
import { placeFloating, type FloatingInput } from './floating.js'

const anchor = { top: 100, bottom: 130, left: 200, right: 280 }
const floating = { width: 160, height: 120 }
const viewport = { width: 1000, height: 800 }

const place = (overrides: Partial<FloatingInput> = {}) =>
	placeFloating({ anchor, floating, viewport, side: 'bottom', align: 'center', ...overrides })

describe('placeFloating', () => {
	it('centers below the anchor by default', () => {
		expect(place()).toEqual({ top: 130, left: 160, side: 'bottom', align: 'center' })
	})

	it('aligns to the start and end edges of the anchor', () => {
		expect(place({ align: 'start' }).left).toBe(200)
		expect(place({ align: 'end' }).left).toBe(120)
	})

	it('places on each side', () => {
		expect(place({ side: 'top', avoidCollisions: false })).toMatchObject({ top: -20, side: 'top' })
		expect(place({ side: 'right', align: 'start' })).toMatchObject({ top: 100, left: 280, side: 'right' })
		expect(place({ side: 'left', align: 'start' })).toMatchObject({ top: 100, left: 40, side: 'left' })
	})

	it('moves away from the anchor by the side offset', () => {
		expect(place({ sideOffset: 8 }).top).toBe(138)
		expect(place({ side: 'top', sideOffset: 8, anchor: { ...anchor, top: 300, bottom: 330 } }).top).toBe(172)
	})

	it('moves along the anchor by the align offset', () => {
		expect(place({ align: 'start', alignOffset: 10 }).left).toBe(210)
		expect(place({ align: 'end', alignOffset: 10 }).left).toBe(110)
	})

	it('flips to the other side when the chosen side does not fit', () => {
		const low = { top: 700, bottom: 730, left: 200, right: 280 }
		expect(place({ anchor: low, sideOffset: 8 })).toMatchObject({ top: 572, side: 'top' })
	})

	it('keeps the chosen side when neither side fits', () => {
		expect(place({ floating: { width: 160, height: 900 } }).side).toBe('bottom')
	})

	it('shifts along the edge to stay inside the viewport padding', () => {
		const edge = { top: 100, bottom: 130, left: 980, right: 1000 }
		expect(place({ anchor: edge, collisionPadding: 8 }).left).toBe(832)
		expect(place({ anchor: { ...anchor, left: 0, right: 10 }, align: 'end', collisionPadding: 8 }).left).toBe(8)
	})

	it('can turn collision handling off', () => {
		const low = { top: 700, bottom: 730, left: 200, right: 280 }
		expect(place({ anchor: low, avoidCollisions: false })).toMatchObject({ top: 730, side: 'bottom' })
	})
})
