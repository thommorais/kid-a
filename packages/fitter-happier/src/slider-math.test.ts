import { describe, expect, it } from 'vitest'
import { closestThumb, keyStep, percentOf, setThumb, snap, valueAt } from './slider-math.js'

describe('snap', () => {
	it('rounds to the nearest step from the minimum', () => {
		expect(snap(7, { min: 0, max: 100, step: 5 })).toBe(5)
		expect(snap(8, { min: 0, max: 100, step: 5 })).toBe(10)
		expect(snap(4, { min: 1, max: 100, step: 3 })).toBe(4)
	})

	it('keeps the value inside min and max', () => {
		expect(snap(-4, { min: 0, max: 10, step: 1 })).toBe(0)
		expect(snap(14, { min: 0, max: 10, step: 1 })).toBe(10)
	})

	it('avoids floating point noise on decimal steps', () => {
		expect(snap(0.30000000000000004, { min: 0, max: 1, step: 0.1 })).toBe(0.3)
	})
})

describe('percentOf', () => {
	it('maps a value to a percent of the range', () => {
		expect(percentOf(25, 0, 100)).toBe(25)
		expect(percentOf(15, 10, 20)).toBe(50)
	})

	it('is 0 for an empty range', () => {
		expect(percentOf(5, 5, 5)).toBe(0)
	})
})

describe('valueAt', () => {
	const track = { start: 100, size: 200 }

	it('maps a pointer position on the track to a snapped value', () => {
		expect(valueAt(200, track, { min: 0, max: 100, step: 1 })).toBe(50)
		expect(valueAt(90, track, { min: 0, max: 100, step: 1 })).toBe(0)
	})

	it('reads the track backwards when inverted', () => {
		expect(valueAt(150, track, { min: 0, max: 100, step: 1, inverted: true })).toBe(75)
	})
})

describe('keyStep', () => {
	const range = { min: 0, max: 100, step: 2 }

	it('moves one step with the arrow keys', () => {
		expect(keyStep(10, 'ArrowRight', range)).toBe(12)
		expect(keyStep(10, 'ArrowDown', range)).toBe(8)
	})

	it('moves ten steps with page keys and shift', () => {
		expect(keyStep(10, 'PageUp', range)).toBe(30)
		expect(keyStep(10, 'ArrowLeft', range, { shift: true })).toBe(0)
	})

	it('jumps to the ends with Home and End', () => {
		expect(keyStep(10, 'Home', range)).toBe(0)
		expect(keyStep(10, 'End', range)).toBe(100)
	})

	it('flips left and right for right-to-left text', () => {
		expect(keyStep(10, 'ArrowRight', range, { dir: 'rtl' })).toBe(8)
	})

	it('returns undefined for other keys', () => {
		expect(keyStep(10, 'Enter', range)).toBeUndefined()
	})
})

describe('closestThumb', () => {
	it('picks the thumb nearest the value', () => {
		expect(closestThumb([10, 60], 40)).toBe(1)
		expect(closestThumb([10, 60], 30)).toBe(0)
	})

	it('picks the later thumb when two thumbs share a value and the pointer is past them', () => {
		expect(closestThumb([50, 50], 70)).toBe(1)
		expect(closestThumb([50, 50], 30)).toBe(0)
	})
})

describe('setThumb', () => {
	it('replaces one value and keeps the list sorted', () => {
		expect(setThumb([10, 60], 0, 80, 0)).toEqual({ values: [60, 80], index: 1 })
	})

	it('refuses a move that breaks the minimum gap between thumbs', () => {
		expect(setThumb([10, 60], 0, 58, 5)).toBeUndefined()
		expect(setThumb([10, 60], 0, 55, 5)).toEqual({ values: [55, 60], index: 0 })
	})
})
