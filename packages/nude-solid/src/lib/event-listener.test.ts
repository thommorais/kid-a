import { createRoot, createSignal, flush, onSettled } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { createEventListener, makeEventListener } from './event-listener.js'

describe('makeEventListener', () => {
	it('calls the handler for each event until it is removed', () => {
		const target = new EventTarget()
		const handler = vi.fn()
		const remove = makeEventListener(target, 'ping', handler)
		target.dispatchEvent(new Event('ping'))
		remove()
		target.dispatchEvent(new Event('ping'))
		expect(handler).toHaveBeenCalledTimes(1)
	})

	it('can be returned as the cleanup of an onSettled scope', () => {
		const handler = vi.fn()
		const dispose = createRoot(dispose => {
			onSettled(() => makeEventListener(document, 'keydown', handler))
			return dispose
		})
		flush()
		document.dispatchEvent(new KeyboardEvent('keydown'))
		dispose()
		document.dispatchEvent(new KeyboardEvent('keydown'))
		expect(handler).toHaveBeenCalledTimes(1)
	})

	it('passes the listener options', () => {
		const target = new EventTarget()
		const handler = vi.fn()
		makeEventListener(target, 'ping', handler, { once: true })
		target.dispatchEvent(new Event('ping'))
		target.dispatchEvent(new Event('ping'))
		expect(handler).toHaveBeenCalledTimes(1)
	})

	it('does nothing for a missing target', () => {
		expect(() => makeEventListener(undefined, 'ping', vi.fn())()).not.toThrow()
	})
})

describe('createEventListener', () => {
	it('moves the listener when the target changes', () => {
		const first = new EventTarget()
		const second = new EventTarget()
		const handler = vi.fn()
		const [target, setTarget] = createSignal<EventTarget | undefined>(first)
		const dispose = createRoot(dispose => {
			createEventListener(target, 'ping', handler)
			return dispose
		})
		flush()
		first.dispatchEvent(new Event('ping'))
		setTarget(second)
		flush()
		first.dispatchEvent(new Event('ping'))
		second.dispatchEvent(new Event('ping'))
		expect(handler).toHaveBeenCalledTimes(2)
		dispose()
	})

	it('waits for a target and removes the listener on dispose', () => {
		const element = document.createElement('div')
		const handler = vi.fn()
		const [target, setTarget] = createSignal<HTMLElement | undefined>()
		const dispose = createRoot(dispose => {
			createEventListener(target, 'click', handler)
			return dispose
		})
		flush()
		setTarget(element)
		flush()
		element.click()
		dispose()
		element.click()
		expect(handler).toHaveBeenCalledTimes(1)
	})

	it('reads the latest handler without moving the listener', () => {
		const target = new EventTarget()
		const calls: string[] = []
		const [label, setLabel] = createSignal('a')
		const dispose = createRoot(dispose => {
			createEventListener(
				() => target,
				'ping',
				() => calls.push(label()),
			)
			return dispose
		})
		flush()
		target.dispatchEvent(new Event('ping'))
		setLabel('b')
		flush()
		target.dispatchEvent(new Event('ping'))
		expect(calls).toEqual(['a', 'b'])
		dispose()
	})
})
