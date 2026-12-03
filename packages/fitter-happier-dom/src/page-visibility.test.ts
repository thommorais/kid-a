// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { pageVisibility } from './page-visibility'

const setVisibility = (state: DocumentVisibilityState) => {
	Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
	document.dispatchEvent(new Event('visibilitychange'))
}

const pageHide = (persisted: boolean) => {
	const event = new Event('pagehide')
	Object.defineProperty(event, 'persisted', { value: persisted })
	window.dispatchEvent(event)
}

afterEach(() => {
	setVisibility('visible')
})

describe('pageVisibility', () => {
	it('reads whether the page is visible', () => {
		const visibility = pageVisibility()

		setVisibility('hidden')
		expect(visibility.visible()).toBe(false)

		setVisibility('visible')
		expect(visibility.visible()).toBe(true)
	})

	it('tells listeners when the page is hidden and shown, until removed', () => {
		const listener = vi.fn()
		const stop = pageVisibility().onChange(listener)

		setVisibility('hidden')
		setVisibility('visible')
		stop()
		setVisibility('hidden')

		expect(listener.mock.calls).toEqual([[false], [true]])
	})

	it('tells leave listeners when the page is left, but not when it is kept in the back-forward cache', () => {
		const listener = vi.fn()
		const stop = pageVisibility().onLeave(listener)

		pageHide(true)
		pageHide(false)
		stop()
		pageHide(false)

		expect(listener).toHaveBeenCalledOnce()
	})
})
