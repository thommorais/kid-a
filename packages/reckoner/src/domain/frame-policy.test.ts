import { describe, expect, it } from 'vitest'
import { frameAction, minGapOf } from './frame-policy'

const base = { animated: true, interactive: false, now: 100, lastTick: 0, minGap: 1000 / 15 }

describe('frameAction', () => {
	it('stops when nothing animates and the pointer is idle', () => {
		expect(frameAction({ ...base, animated: false })).toBe('stop')
	})

	it('keeps drawing a still picture while the pointer is active', () => {
		expect(frameAction({ ...base, animated: false, interactive: true })).toBe('draw')
	})

	it('skips a frame that comes sooner than the frame gap', () => {
		expect(frameAction({ ...base, now: 30, lastTick: 0 })).toBe('skip')
	})

	it('draws once the gap has passed', () => {
		expect(frameAction({ ...base, now: 70, lastTick: 0 })).toBe('draw')
	})

	it('ignores the gap while the pointer is active', () => {
		expect(frameAction({ ...base, now: 1, lastTick: 0, interactive: true })).toBe('draw')
	})

	it('turns a frame rate into a gap in milliseconds', () => {
		expect(minGapOf(20)).toBe(50)
		expect(minGapOf(Infinity)).toBe(0)
	})
})
