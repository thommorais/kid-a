import { createRoot, createSignal, flush } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import { createBattery } from './create-battery'
import { createHeadroom } from './create-headroom'
import { createIntersectionObserver } from './create-intersection-observer'
import { createKeybindings } from './create-keybindings'
import { createLocalStorage } from './create-local-storage'
import { createLongPress } from './create-long-press'
import { createMeasure } from './create-measure'
import { createMousePosition } from './create-mouse'
import { createWindowScroll } from './create-window-scroll'
import { createMediaQuery } from './create-media-query'
import { createWindowEvent } from './create-window-event'

afterEach(() => {
	localStorage.clear()
	vi.useRealTimers()
})

it('protects shared DOM snapshots across roots and scroll updates', () => {
	vi.stubGlobal('navigator', {})
	const mount = () =>
		createRoot(dispose => ({
			position: createWindowScroll()[0],
			dimensions: createMeasure()[1],
			battery: createBattery(),
			mouse: createMousePosition(),
			dispose,
		}))
	const first = mount()
	const second = mount()
	expect(Reflect.set(first.position(), 'x', 123)).toBe(false)
	expect(Reflect.set(first.dimensions(), 'width', 456)).toBe(false)
	expect(Reflect.set(first.battery(), 'level', 0.5)).toBe(false)
	expect(Reflect.set(first.mouse(), 'x', 123)).toBe(false)
	expect(second.position().x).toBe(0)
	expect(second.dimensions().width).toBeNull()
	expect(second.battery().level).toBeNull()
	expect(second.mouse().x).toBe(0)
	flush()
	expect(first.battery().supported).toBe(false)
	expect(Reflect.set(first.battery(), 'supported', true)).toBe(false)
	vi.spyOn(window, 'scrollY', 'get').mockReturnValue(30)
	window.dispatchEvent(new Event('scroll'))
	flush()
	expect(Reflect.set(first.position(), 'y', 100)).toBe(false)
	expect(second.position().y).toBe(30)
	first.dispose()
	second.dispose()
})

it('rebinds media queries and removes the last listener on disposal', () => {
	const lists = ['first', 'second'].map(() => Object.assign(new EventTarget(), { matches: false }))
	vi.spyOn(window, 'matchMedia').mockImplementation(q => lists[q === 'first' ? 0 : 1] as MediaQueryList)
	const { matches, change, dispose } = createRoot(dispose => {
		const [query, change] = createSignal('first')
		return { matches: createMediaQuery(query), change, dispose }
	})
	flush()
	lists[0]!.matches = true
	lists[0]!.dispatchEvent(new Event('change'))
	flush()
	expect(matches()).toBe(true)
	change('second')
	flush()
	expect(matches()).toBe(false)
	lists[0]!.dispatchEvent(new Event('change'))
	flush()
	expect(matches()).toBe(false)
	dispose()
	lists[1]!.matches = true
	lists[1]!.dispatchEvent(new Event('change'))
	flush()
	expect(matches()).toBe(false)
})

it('synchronizes same-tab writes, functional updates and a changed storage key', () => {
	const {
		first: [value, set],
		second: [other, , remove],
		change,
		dispose,
	} = createRoot(dispose => {
		const [key, change] = createSignal('one')
		return {
			first: createLocalStorage({
				get key() {
					return key()
				},
				defaultValue: 0,
			}),
			second: createLocalStorage({ key: 'one', defaultValue: 0 }),
			change,
			dispose,
		}
	})
	flush()
	set(1)
	set(n => n + 1)
	flush()
	expect(other()).toBe(2)
	remove()
	flush()
	expect(value()).toBe(0)
	localStorage.setItem('two', '9')
	change('two')
	flush()
	expect(value()).toBe(9)
	dispose()
})

it('releases a header and reveals it proportionally on reversal', () => {
	const onPin = vi.fn(),
		onRelease = vi.fn()
	const scroll = (y: number) => {
		vi.spyOn(window, 'scrollY', 'get').mockReturnValue(y)
		window.dispatchEvent(new Event('scroll'))
		flush()
	}
	const { header, dispose } = createRoot(dispose => ({ header: createHeadroom({ onPin, onRelease }), dispose }))
	flush()
	expect(header.scrollProgress()).toBe(1)
	scroll(50)
	expect(header.scrollProgress()).toBe(0.5)
	scroll(20)
	expect(header.scrollProgress()).toBe(0.8)
	expect(onPin).toHaveBeenCalledTimes(2)
	expect(onRelease).toHaveBeenCalledTimes(1)
	dispose()
})

it('disconnects the observer when the ref moves or the owner is disposed', () => {
	const observe = vi.fn(),
		disconnect = vi.fn()
	vi.stubGlobal(
		'IntersectionObserver',
		class {
			observe = observe
			disconnect = disconnect
		},
	)
	const { state, dispose } = createRoot(dispose => ({ state: createIntersectionObserver(), dispose }))
	const first = document.createElement('div'),
		second = document.createElement('div')
	state.ref(first)
	flush()
	expect(observe).toHaveBeenLastCalledWith(first)
	state.ref(second)
	flush()
	expect(disconnect).toHaveBeenCalledTimes(1)
	expect(observe).toHaveBeenLastCalledWith(second)
	dispose()
	expect(disconnect).toHaveBeenCalledTimes(2)
})

it('stops event, key sequence and pending long-press handlers on disposal', () => {
	vi.useFakeTimers()
	const key = vi.fn(),
		custom = vi.fn(),
		hold = vi.fn()
	const { handlers, dispose } = createRoot(dispose => {
		createKeybindings({ 'g i': key })
		createWindowEvent('app-event', custom)
		return { handlers: createLongPress(hold), dispose }
	})
	flush()
	const press = (value: string) =>
		window.dispatchEvent(new KeyboardEvent('keydown', { key: value, code: 'Key' + value.toUpperCase() }))
	press('g')
	press('i')
	window.dispatchEvent(new CustomEvent('app-event'))
	handlers.onPointerDown(new PointerEvent('pointerdown'))
	dispose()
	vi.advanceTimersByTime(600)
	press('g')
	press('i')
	window.dispatchEvent(new CustomEvent('app-event'))
	expect(key).toHaveBeenCalledTimes(1)
	expect(custom).toHaveBeenCalledTimes(1)
	expect(hold).not.toHaveBeenCalled()
})

it('ignores a battery request that resolves after disposal', async () => {
	const battery = Object.assign(new EventTarget(), { level: 0.5, charging: true, chargingTime: 0, dischargingTime: 1 })
	let resolveBattery!: (manager: typeof battery) => void
	const request = new Promise<typeof battery>(resolve => {
		resolveBattery = resolve
	})
	const add = vi.spyOn(battery, 'addEventListener')
	vi.stubGlobal('navigator', { getBattery: () => request })
	const { state, dispose } = createRoot(dispose => ({ state: createBattery(), dispose }))
	flush()
	dispose()
	resolveBattery(battery)
	await request
	await Promise.resolve()
	expect(add).not.toHaveBeenCalled()
	expect(state().loading).toBe(true)
})
