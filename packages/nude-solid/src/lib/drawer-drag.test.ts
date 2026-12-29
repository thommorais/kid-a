import { afterEach, describe, expect, it } from 'vitest'
import { canDrag, dragIntent, dragOffset, releaseOutcome } from './drawer-drag.js'

describe('dragOffset', () => {
	it('follows the pointer down', () => {
		expect(dragOffset(40)).toBe(40)
	})

	it('stops at the resting edge when the pointer moves up', () => {
		expect(dragOffset(-30)).toBe(0)
	})
})

describe('releaseOutcome', () => {
	it('settles when the drawer did not move down', () => {
		expect(releaseOutcome({ offset: 0, height: 400, elapsed: 10 })).toBe('settle')
	})

	it('closes on a fast flick, even over a short distance', () => {
		expect(releaseOutcome({ offset: 50, height: 400, elapsed: 100 })).toBe('close')
	})

	it('needs a fast flick to travel at least 24px', () => {
		expect(releaseOutcome({ offset: 23, height: 400, elapsed: 10 })).toBe('settle')
		expect(releaseOutcome({ offset: 24, height: 400, elapsed: 10 })).toBe('close')
	})

	it('closes when pulled a quarter of the height or more', () => {
		expect(releaseOutcome({ offset: 100, height: 400, elapsed: 1000 })).toBe('close')
	})

	it('settles when pulled less than a quarter, slowly', () => {
		expect(releaseOutcome({ offset: 99, height: 400, elapsed: 1000 })).toBe('settle')
	})

	it('measures the quarter against the visible height only', () => {
		expect(releaseOutcome({ offset: 60, height: 2000, viewport: 240, elapsed: 1000 })).toBe('close')
	})
})

describe('dragIntent', () => {
	it('waits until the pointer leaves the slop', () => {
		expect(dragIntent(3)).toBe('pending')
		expect(dragIntent(-3)).toBe('pending')
	})

	it('drags when the first movement is down', () => {
		expect(dragIntent(4)).toBe('drag')
	})

	it('leaves the gesture to scrolling when the first movement is up', () => {
		expect(dragIntent(-4)).toBe('scroll')
	})

	it('leaves the gesture to scrolling when it moves more across the axis than along it', () => {
		expect(dragIntent(4, 10)).toBe('scroll')
		expect(dragIntent(10, -4)).toBe('drag')
		expect(dragIntent(2, 3)).toBe('pending')
	})
})

describe('canDrag', () => {
	afterEach(() => {
		document.body.replaceChildren()
	})

	const mount = (html: string) => {
		document.body.innerHTML = html
		const root = document.querySelector<HTMLElement>('[data-root]')
		const target = document.querySelector<HTMLElement>('[data-target]')
		if (!root || !target) throw new Error('fixture needs data-root and data-target')
		return { root, target }
	}

	it('allows a drag that starts on plain content', () => {
		const { root, target } = mount('<div data-root><p data-target>Hello</p></div>')
		expect(canDrag(target, root)).toBe(true)
	})

	it('refuses a drag that starts on a form control', () => {
		for (const tag of ['input', 'textarea', 'select']) {
			const { root, target } = mount(`<div data-root><${tag} data-target></${tag}></div>`)
			expect(canDrag(target, root)).toBe(false)
		}
	})

	it('refuses a drag inside an opt-out region', () => {
		const { root, target } = mount('<div data-root><div data-drawer-no-drag><span data-target>x</span></div></div>')
		expect(canDrag(target, root)).toBe(false)
	})

	it('refuses a drag inside a region that is scrolled down', () => {
		const { root, target } = mount('<div data-root><div data-scroller><span data-target>x</span></div></div>')
		const scroller = document.querySelector<HTMLElement>('[data-scroller]')
		if (!scroller) throw new Error('missing scroller')
		Object.defineProperty(scroller, 'scrollTop', { value: 20 })
		expect(canDrag(target, root)).toBe(false)
	})

	it('checks only the scroll position along the drag axis', () => {
		const { root, target } = mount('<div data-root><div data-scroller><p data-target>Hello</p></div></div>')
		const scroller = document.querySelector<HTMLElement>('[data-scroller]')!
		scroller.scrollTop = 40
		expect(canDrag(target, root, 'x')).toBe(true)
		scroller.scrollLeft = 40
		expect(canDrag(target, root, 'x')).toBe(false)
	})
})
