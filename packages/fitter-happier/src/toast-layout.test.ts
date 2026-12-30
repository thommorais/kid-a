import { describe, expect, it } from 'vitest'
import {
	dampen,
	listStyle,
	defaultSwipeDirections,
	lockAxis,
	stackOffset,
	swipeAmount,
	swipeOutcome,
	toastStyle,
	viewportOffsets,
	type ToastFrame,
} from './toast-layout.js'

describe('defaultSwipeDirections', () => {
	it('swipes toward the edges of the position', () => {
		expect(defaultSwipeDirections('bottom-right')).toEqual(['bottom', 'right'])
		expect(defaultSwipeDirections('top-left')).toEqual(['top', 'left'])
	})

	it('ignores the center', () => {
		expect(defaultSwipeDirections('top-center')).toEqual(['top'])
	})
})

describe('lockAxis', () => {
	it('stays unlocked until the pointer moves more than 1px', () => {
		expect(lockAxis({ x: 1, y: -1 })).toBeUndefined()
	})

	it('locks to the axis with the larger move', () => {
		expect(lockAxis({ x: 5, y: 2 })).toBe('x')
		expect(lockAxis({ x: 2, y: -6 })).toBe('y')
	})
})

describe('dampen', () => {
	it('slows a move in a direction that is not allowed', () => {
		expect(dampen(20)).toBeCloseTo(8)
		expect(dampen(-20)).toBeCloseTo(-8)
	})
})

describe('swipeAmount', () => {
	it('follows the pointer in an allowed direction', () => {
		expect(swipeAmount({ x: 30, y: 4 }, 'x', ['bottom', 'right'])).toEqual({ x: 30, y: 0 })
	})

	it('dampens the pointer in a direction that is not allowed', () => {
		expect(swipeAmount({ x: -20, y: 0 }, 'x', ['bottom', 'right'])).toEqual({ x: dampen(-20), y: 0 })
	})

	it('does not move on an axis with no allowed direction', () => {
		expect(swipeAmount({ x: 40, y: 0 }, 'x', ['bottom'])).toEqual({ x: 0, y: 0 })
	})
})

describe('swipeOutcome', () => {
	it('dismisses past the 45px threshold in an allowed direction', () => {
		expect(swipeOutcome({ axis: 'x', amount: { x: 45, y: 0 }, elapsed: 1000, directions: ['right'] })).toBe('right')
		expect(swipeOutcome({ axis: 'y', amount: { x: 0, y: 50 }, elapsed: 1000, directions: ['bottom'] })).toBe('down')
	})

	it('dismisses a fast flick under the threshold', () => {
		expect(swipeOutcome({ axis: 'y', amount: { x: 0, y: -20 }, elapsed: 100, directions: ['top'] })).toBe('up')
	})

	it('keeps the toast on a slow short move', () => {
		expect(swipeOutcome({ axis: 'x', amount: { x: 20, y: 0 }, elapsed: 1000, directions: ['right'] })).toBeUndefined()
	})

	it('keeps the toast when the direction is not allowed', () => {
		expect(swipeOutcome({ axis: 'x', amount: { x: -80, y: 0 }, elapsed: 50, directions: ['right'] })).toBeUndefined()
	})

	it('keeps the toast when no axis is locked', () => {
		expect(
			swipeOutcome({ axis: undefined, amount: { x: 0, y: 0 }, elapsed: 10, directions: ['right'] }),
		).toBeUndefined()
	})
})

describe('stackOffset', () => {
	it('adds the heights and gaps of the toasts in front', () => {
		const heights = [
			{ id: 'a', height: 50 },
			{ id: 'b', height: 60 },
			{ id: 'c', height: 70 },
		]
		expect(stackOffset(heights, 'a', 14)).toBe(0)
		expect(stackOffset(heights, 'c', 14)).toBe(50 + 60 + 2 * 14)
	})

	it('is 0 for a toast that has no height yet', () => {
		expect(stackOffset([{ id: 'a', height: 50 }], 'new', 14)).toBe(0)
	})
})

describe('viewportOffsets', () => {
	it('uses 24px, and 16px on mobile, by default', () => {
		expect(viewportOffsets(undefined, undefined)).toMatchObject({
			'--offset-top': '24px',
			'--mobile-offset-left': '16px',
		})
	})

	it('applies a number to every side', () => {
		expect(viewportOffsets(8, undefined)).toMatchObject({ '--offset-top': '8px', '--offset-right': '8px' })
	})

	it('fills missing sides of an object with the default', () => {
		expect(viewportOffsets({ bottom: '2rem' }, undefined)).toMatchObject({
			'--offset-bottom': '2rem',
			'--offset-top': '24px',
		})
	})
})

const frame = (overrides: Partial<ToastFrame> = {}): ToastFrame => ({
	y: 'bottom',
	x: 'right',
	index: 0,
	count: 1,
	gap: 14,
	offset: 0,
	initialHeight: 60,
	frontHeight: 60,
	visible: true,
	mounted: true,
	expanded: false,
	removed: false,
	swiping: false,
	swipeOut: undefined,
	swipe: { x: 0, y: 0 },
	reducedMotion: false,
	...overrides,
})

describe('toastStyle', () => {
	it('starts off screen below a bottom toaster before mount', () => {
		expect(toastStyle(frame({ mounted: false }))).toMatchObject({ transform: 'translateY(100%)', opacity: '0' })
	})

	it('starts off screen above a top toaster before mount', () => {
		expect(toastStyle(frame({ y: 'top', mounted: false })).transform).toBe('translateY(-100%)')
	})

	it('puts the front toast in place', () => {
		expect(toastStyle(frame())).toMatchObject({ transform: 'translateY(0px)', opacity: '1', 'z-index': '1' })
	})

	it('scales and lifts toasts behind the front one when collapsed', () => {
		expect(toastStyle(frame({ index: 2, count: 3 }))).toMatchObject({
			transform: 'translateY(-28px) scale(0.9)',
			height: '60px',
			'z-index': '1',
		})
	})

	it('spreads the toasts by their offset when expanded', () => {
		expect(toastStyle(frame({ index: 1, count: 2, offset: 74, expanded: true }))).toMatchObject({
			transform: 'translateY(-74px)',
			height: '60px',
		})
	})

	it('hides toasts past the visible limit', () => {
		expect(toastStyle(frame({ index: 3, count: 4, visible: false }))).toMatchObject({
			opacity: '0',
			'pointer-events': 'none',
		})
	})

	it('moves a removed front toast out of the edge', () => {
		expect(toastStyle(frame({ removed: true }))).toMatchObject({ transform: 'translateY(100%)', opacity: '0' })
	})

	it('drops a removed toast behind the front one', () => {
		expect(toastStyle(frame({ index: 1, count: 2, removed: true }))).toMatchObject({
			transform: 'translateY(40%)',
			opacity: '0',
		})
	})

	it('follows the pointer without a transition while swiping', () => {
		expect(toastStyle(frame({ swiping: true, swipe: { x: 12, y: 0 } }))).toMatchObject({
			transform: 'translateY(0px) translate(12px, 0px)',
			transition: 'none',
		})
	})

	it('slides out in the swipe direction', () => {
		expect(toastStyle(frame({ removed: true, swipeOut: 'right', swipe: { x: 50, y: 0 } }))).toMatchObject({
			transform: 'translateY(0px) translate(calc(50px + 100%), 0px)',
			opacity: '0',
		})
	})

	it('turns transitions off for reduced motion', () => {
		expect(toastStyle(frame({ reducedMotion: true })).transition).toBe('none')
	})
})

describe('listStyle', () => {
	it('pins a bottom-right list to its offsets', () => {
		expect(listStyle({ y: 'bottom', x: 'right', mobile: false, width: 356, gap: 14, frontHeight: 60 })).toMatchObject({
			position: 'fixed',
			bottom: 'var(--offset-bottom)',
			right: 'var(--offset-right)',
			width: '356px',
			'--gap': '14px',
			'--front-toast-height': '60px',
		})
	})

	it('centers a center list', () => {
		expect(listStyle({ y: 'top', x: 'center', mobile: false, width: 356, gap: 14, frontHeight: 0 })).toMatchObject({
			top: 'var(--offset-top)',
			left: '50%',
			transform: 'translateX(-50%)',
		})
	})

	it('spans the screen between the mobile offsets on mobile', () => {
		const style = listStyle({ y: 'bottom', x: 'center', mobile: true, width: 356, gap: 14, frontHeight: 0 })
		expect(style).toMatchObject({
			bottom: 'var(--mobile-offset-bottom)',
			left: 'var(--mobile-offset-left)',
			right: 'var(--mobile-offset-right)',
		})
		expect(style.transform).toBeUndefined()
	})
})
