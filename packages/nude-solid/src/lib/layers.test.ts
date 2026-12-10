import { afterEach, describe, expect, it, vi } from 'vitest'
import { findLayer, pushLayer, type Layer } from './layers.js'

let cleanups: (() => void)[] = []

afterEach(() => {
	for (const cleanup of cleanups.reverse()) cleanup()
	cleanups = []
	document.body.replaceChildren()
})

const element = () => {
	const node = document.createElement('div')
	document.body.append(node)
	return node
}

const push = (layer: Partial<Layer> & { el: HTMLElement }) => {
	const full: Layer = {
		contains: target => layer.el.contains(target),
		active: () => true,
		...layer,
	}
	const pop = pushLayer(full)
	cleanups.push(pop)
	return { layer: full, pop }
}

const pointerDown = (target: Element, pointerType = 'mouse') =>
	target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType, button: 0 }))

const pointerUp = (target: Element) =>
	target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerType: 'mouse' }))

const escape = () =>
	document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))

describe('pushLayer', () => {
	it('sends Escape to the topmost layer only', () => {
		const below = vi.fn()
		const above = vi.fn()
		push({ el: element(), onEscape: below })
		push({ el: element(), onEscape: above })
		escape()
		expect(above).toHaveBeenCalledOnce()
		expect(below).not.toHaveBeenCalled()
	})

	it('skips layers that are no longer active', () => {
		const below = vi.fn()
		push({ el: element(), onEscape: below })
		push({ el: element(), onEscape: vi.fn(), active: () => false })
		escape()
		expect(below).toHaveBeenCalledOnce()
	})

	it('ignores an Escape that something else already handled', () => {
		const onEscape = vi.fn()
		push({ el: element(), onEscape })
		const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
		event.preventDefault()
		document.dispatchEvent(event)
		expect(onEscape).not.toHaveBeenCalled()
	})

	it('dismisses on a press outside and not on a press inside', () => {
		const onOutsidePress = vi.fn()
		const { layer } = push({ el: element(), onOutsidePress })
		pointerDown(layer.el as HTMLElement)
		expect(onOutsidePress).not.toHaveBeenCalled()
		pointerDown(element())
		expect(onOutsidePress).toHaveBeenCalledOnce()
	})

	it('closes every layer above the one pressed, and keeps that one', () => {
		const parentPress = vi.fn()
		const childPress = vi.fn()
		const parent = push({ el: element(), onOutsidePress: parentPress })
		push({ el: element(), onOutsidePress: childPress, parent: parent.layer })
		pointerDown(parent.layer.el as HTMLElement)
		expect(childPress).toHaveBeenCalledOnce()
		expect(parentPress).not.toHaveBeenCalled()
	})

	it('dismisses an unrelated layer below for a press inside a layer above', () => {
		const belowPress = vi.fn()
		push({ el: element(), onOutsidePress: belowPress })
		const above = push({ el: element() })
		pointerDown(above.layer.el as HTMLElement)
		expect(belowPress).toHaveBeenCalledOnce()
	})

	it('counts a press inside a child layer as inside its parent', () => {
		const parentPress = vi.fn()
		const parent = push({ el: element(), onOutsidePress: parentPress })
		const child = push({ el: element(), parent: parent.layer })
		pointerDown(child.layer.el as HTMLElement)
		expect(parentPress).not.toHaveBeenCalled()
	})

	it('waits for the release outside when the layer dismisses on click', () => {
		const onOutsidePress = vi.fn()
		const { layer } = push({ el: element(), onOutsidePress, outsidePress: 'click' })
		const outside = element()
		pointerDown(outside)
		expect(onOutsidePress).not.toHaveBeenCalled()
		pointerUp(layer.el as HTMLElement)
		expect(onOutsidePress).not.toHaveBeenCalled()
		pointerDown(outside)
		pointerUp(outside)
		expect(onOutsidePress).toHaveBeenCalledOnce()
	})

	it('dismisses on the release of a touch tap, without waiting for a click', () => {
		const onOutsidePress = vi.fn()
		push({ el: element(), onOutsidePress })
		const outside = element()
		outside.dispatchEvent(
			new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: 5, clientY: 5 }),
		)
		expect(onOutsidePress).not.toHaveBeenCalled()
		outside.dispatchEvent(
			new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', clientX: 6, clientY: 6 }),
		)
		expect(onOutsidePress).toHaveBeenCalledOnce()
	})

	it('does not dismiss for a touch that moved like a scroll', () => {
		const onOutsidePress = vi.fn()
		push({ el: element(), onOutsidePress })
		const outside = element()
		outside.dispatchEvent(
			new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: 5, clientY: 5 }),
		)
		outside.dispatchEvent(
			new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', clientX: 5, clientY: 60 }),
		)
		outside.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
		expect(onOutsidePress).not.toHaveBeenCalled()
	})

	it('counts a press inside a shadow root in the layer as inside', () => {
		const onOutsidePress = vi.fn()
		const { layer } = push({ el: element(), onOutsidePress })
		const host = document.createElement('div')
		;(layer.el as HTMLElement).append(host)
		const inner = document.createElement('button')
		host.attachShadow({ mode: 'open' }).append(inner)
		inner.dispatchEvent(
			new PointerEvent('pointerdown', { bubbles: true, composed: true, cancelable: true, pointerType: 'mouse' }),
		)
		expect(onOutsidePress).not.toHaveBeenCalled()
	})

	it('consumes the outside press of a modal layer', () => {
		push({ el: element(), onOutsidePress: vi.fn(), modal: true })
		const outside = element()
		const event = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'mouse' })
		outside.dispatchEvent(event)
		expect(event.defaultPrevented).toBe(true)
	})

	it('lets a press through an exiting non-modal layer', () => {
		const below = vi.fn()
		push({ el: element(), onOutsidePress: below })
		push({ el: element(), active: () => false, exiting: () => true })
		pointerDown(element())
		expect(below).toHaveBeenCalledOnce()
	})

	it('stops listening once the last layer is popped', () => {
		const onEscape = vi.fn()
		const { pop } = push({ el: element(), onEscape })
		pop()
		escape()
		expect(onEscape).not.toHaveBeenCalled()
	})
})

describe('findLayer', () => {
	it('finds the topmost active layer that holds a node', () => {
		const outer = push({ el: element() })
		const inner = document.createElement('button')
		;(outer.layer.el as HTMLElement).append(inner)
		expect(findLayer(inner)).toBe(outer.layer)
		expect(findLayer(element())).toBeUndefined()
	})
})
