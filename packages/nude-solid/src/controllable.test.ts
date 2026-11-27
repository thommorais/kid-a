import { createRoot, createSignal, flush } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'

describe('createControllable', () => {
	it('updates local state and reports changes once', () => {
		const changed = vi.fn()
		const {
			state: [value, set],
			dispose,
		} = createRoot(dispose => ({
			state: createControllable({ value: () => undefined, defaultValue: () => 0, onChange: changed }),
			dispose,
		}))
		set(1)
		flush()
		set(1)
		expect(value()).toBe(1)
		expect(changed).toHaveBeenCalledExactlyOnceWith(1)
		dispose()
	})

	it('keeps controlled values owned by the caller', () => {
		const changed = vi.fn()
		const {
			state: [value, set],
			update,
			dispose,
		} = createRoot(dispose => {
			const [external, update] = createSignal<number | undefined>(5)
			return {
				state: createControllable({ value: external, defaultValue: () => 0, onChange: changed }),
				update,
				dispose,
			}
		})
		set(8)
		flush()
		expect(value()).toBe(5)
		expect(changed).toHaveBeenCalledWith(8)
		update(12)
		flush()
		expect(value()).toBe(12)
		dispose()
	})

	it('treats null and false as controlled values', () => {
		const {
			nullable: [nullable, setNullable],
			flag: [flag, setFlag],
			dispose,
		} = createRoot(dispose => ({
			nullable: createControllable<string | null>({ value: () => null, defaultValue: () => 'fallback' }),
			flag: createControllable({ value: () => false, defaultValue: () => true }),
			dispose,
		}))
		setNullable('next')
		setFlag(true)
		flush()
		expect(nullable()).toBeNull()
		expect(flag()).toBe(false)
		dispose()
	})

	it('applies multiple functional updates in one event', () => {
		const {
			state: [value, set],
			dispose,
		} = createRoot(dispose => ({
			state: createControllable({ value: () => undefined, defaultValue: () => 0 }),
			dispose,
		}))
		set(current => current + 1)
		set(current => current + 1)
		flush()
		expect(value()).toBe(2)
		dispose()
	})

	it('initializes defaults once even when their source changes', () => {
		const {
			state: [value, set],
			updateDefault,
			dispose,
		} = createRoot(dispose => {
			const [initial, updateDefault] = createSignal(3)
			return { state: createControllable({ value: () => undefined, defaultValue: initial }), updateDefault, dispose }
		})
		expect(value()).toBe(3)
		set(7)
		flush()
		updateDefault(11)
		flush()
		expect(value()).toBe(7)
		dispose()
	})

	it('preserves the current value when custom equality accepts a replacement', () => {
		const initial = { id: 1 }
		const changed = vi.fn()
		const {
			state: [value, set],
			dispose,
		} = createRoot(dispose => ({
			state: createControllable({
				value: () => undefined,
				defaultValue: () => initial,
				equals: (a, b) => a.id === b.id,
				onChange: changed,
			}),
			dispose,
		}))
		set({ id: 1 })
		flush()
		expect(value()).toBe(initial)
		expect(changed).not.toHaveBeenCalled()
		dispose()
	})
})

describe('composeEventHandlers', () => {
	it('allows the consumer to cancel behavior', () => {
		const internal = vi.fn()
		const event = new Event('click', { cancelable: true })
		composeEventHandlers(event => event.preventDefault(), internal)(event)
		expect(internal).not.toHaveBeenCalled()
	})

	it('runs consumer behavior first', () => {
		const calls: string[] = []
		composeEventHandlers(
			() => calls.push('consumer'),
			() => calls.push('internal'),
		)(new Event('click'))
		expect(calls).toEqual(['consumer', 'internal'])
	})
})
