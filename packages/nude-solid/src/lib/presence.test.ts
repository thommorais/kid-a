import { createRoot, createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPresence, type Presence } from './presence.js'

type Running = { animation: Animation; finish: () => void }

const running = (): Running => {
	let finish = () => {}
	const finished = new Promise<Animation>(resolve => {
		finish = () => resolve(animation)
	})
	const animation = {
		finished,
		playState: 'running',
		playbackRate: 1,
		effect: { getComputedTiming: () => ({ endTime: 200 }) },
	} as unknown as Animation
	return { animation, finish }
}

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

const settle = async () => {
	flush()
	await frame()
	for (let round = 0; round < 5; round++) await Promise.resolve()
	flush()
}

let disposers: (() => void)[] = []

afterEach(() => {
	for (const dispose of disposers) dispose()
	disposers = []
})

const setup = (initial: boolean, animations: () => Animation[] = () => []) => {
	const element = document.createElement('div')
	document.body.append(element)
	Object.defineProperty(element, 'getAnimations', { value: animations })
	const [open, setOpen] = createSignal(initial)
	const presence = createRoot(dispose => {
		disposers.push(() => {
			dispose()
			element.remove()
		})
		return createPresence({ open, element: () => element })
	})
	flush()
	return { presence, setOpen }
}

const snapshot = (presence: Presence) => ({
	present: presence.present(),
	exiting: presence.exiting(),
	state: presence.state(),
})

describe('createPresence', () => {
	it('starts closed and absent', () => {
		const { presence } = setup(false)
		expect(snapshot(presence)).toEqual({ present: false, exiting: false, state: 'closed' })
	})

	it('stays absent when its source runs again with the same value', () => {
		const [value, setValue] = createSignal<string[]>([])
		const presence = createRoot(dispose => {
			disposers.push(dispose)
			return createPresence({ open: () => value().includes('a'), element: () => undefined })
		})
		flush()
		setValue(['b'])
		flush()
		expect(presence.present()).toBe(false)
	})

	it('is present and open as soon as it opens', () => {
		const { presence, setOpen } = setup(false)
		setOpen(true)
		flush()
		expect(snapshot(presence)).toEqual({ present: true, exiting: false, state: 'open' })
	})

	it('leaves on the next frame when nothing animates', async () => {
		const { presence, setOpen } = setup(true)
		setOpen(false)
		flush()
		expect(snapshot(presence)).toEqual({ present: true, exiting: true, state: 'closed' })
		await settle()
		expect(snapshot(presence)).toEqual({ present: false, exiting: false, state: 'closed' })
	})

	it('stays present until the exit animation finishes', async () => {
		const exit = running()
		let animations: Animation[] = []
		const { presence, setOpen } = setup(true, () => animations)
		setOpen(false)
		flush()
		animations = [exit.animation]
		await settle()
		expect(presence.present()).toBe(true)
		animations = []
		exit.finish()
		await settle()
		expect(presence.present()).toBe(false)
	})

	it('ignores an exit that ends after it opened again', async () => {
		const exit = running()
		let animations: Animation[] = [exit.animation]
		const { presence, setOpen } = setup(true, () => animations)
		setOpen(false)
		await settle()
		setOpen(true)
		flush()
		animations = []
		exit.finish()
		await settle()
		expect(snapshot(presence)).toEqual({ present: true, exiting: false, state: 'open' })
	})

	it('does not wait for finished, paused or infinite animations', async () => {
		const held = running()
		Object.assign(held.animation, { playState: 'finished' })
		const paused = running()
		const infinite = running()
		Object.assign(paused.animation, { playState: 'paused' })
		Object.assign(infinite.animation, { effect: { getComputedTiming: () => ({ endTime: Infinity }) } })
		const { presence, setOpen } = setup(true, () => [held.animation, paused.animation, infinite.animation])
		setOpen(false)
		await settle()
		expect(presence.present()).toBe(false)
	})

	it('returns focus from inside the element when the exit starts', () => {
		const element = document.createElement('div')
		const inner = document.createElement('button')
		const opener = document.createElement('button')
		element.append(inner)
		document.body.append(element, opener)
		const [open, setOpen] = createSignal(true)
		createRoot(dispose => {
			disposers.push(() => {
				dispose()
				element.remove()
				opener.remove()
			})
			return createPresence({ open, element: () => element, returnFocus: () => opener })
		})
		flush()
		inner.focus()
		setOpen(false)
		flush()
		expect(document.activeElement).toBe(opener)
	})

	it('leaves focus alone when it is outside the element', () => {
		const element = document.createElement('div')
		const opener = document.createElement('button')
		const elsewhere = document.createElement('input')
		document.body.append(element, opener, elsewhere)
		const [open, setOpen] = createSignal(true)
		createRoot(dispose => {
			disposers.push(() => {
				dispose()
				element.remove()
				opener.remove()
				elsewhere.remove()
			})
			return createPresence({ open, element: () => element, returnFocus: () => opener })
		})
		flush()
		elsewhere.focus()
		setOpen(false)
		flush()
		expect(document.activeElement).toBe(elsewhere)
	})

	it('calls onExited once the exit ends, and not for an exit cut short', async () => {
		const exited = vi.fn()
		const exit = running()
		let animations: Animation[] = [exit.animation]
		const element = document.createElement('div')
		document.body.append(element)
		Object.defineProperty(element, 'getAnimations', { value: () => animations })
		const [open, setOpen] = createSignal(true)
		createRoot(dispose => {
			disposers.push(() => {
				dispose()
				element.remove()
			})
			return createPresence({ open, element: () => element, onExited: exited })
		})
		flush()
		setOpen(false)
		await settle()
		setOpen(true)
		flush()
		animations = []
		exit.finish()
		await settle()
		expect(exited).not.toHaveBeenCalled()
		setOpen(false)
		await settle()
		expect(exited).toHaveBeenCalledOnce()
	})

	it('marks the first frame after opening as starting', async () => {
		const { presence, setOpen } = setup(false)
		expect(presence.starting()).toBe(false)
		setOpen(true)
		flush()
		expect(presence.starting()).toBe(true)
		await frame()
		flush()
		expect(presence.starting()).toBe(true)
		await new Promise(resolve => setTimeout(resolve))
		flush()
		expect(presence.starting()).toBe(false)
	})

	it('does not mark content that is open from the start as starting', () => {
		const { presence } = setup(true)
		expect(presence.starting()).toBe(false)
	})

	it('leaves on the next frame when the element is missing', async () => {
		const [open, setOpen] = createSignal(true)
		const presence = createRoot(dispose => {
			disposers.push(dispose)
			return createPresence({ open, element: () => undefined })
		})
		flush()
		setOpen(false)
		await settle()
		expect(presence.present()).toBe(false)
	})
})
