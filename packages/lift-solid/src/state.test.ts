import { createRoot, createSignal, flush } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import { createCallbackRef } from './create-callback-ref'
import { createControllableState } from './create-controllable-state'
import { createDebouncedCallback } from './create-debounced-callback'
import { createDebouncedState } from './create-debounced-state'
import { createDebouncedValue } from './create-debounced-value'
import { createDisclosure } from './create-disclosure'
import { createDraft } from './create-draft'
import { createMap } from './create-map'
import { createPagination } from './create-pagination'
import { createValidatedState } from './create-validated-state'
import { createRequiredContext } from './required-context'

afterEach(() => vi.useRealTimers())

it('treats null as controlled and reads the latest change handler', () => {
	const report = vi.fn()
	const { value, set, external, dispose } = createRoot(dispose => {
		const [source, external] = createSignal<number | null | undefined>(undefined)
		const [value, set] = createControllableState(
			source,
			3,
			createCallbackRef(() => report),
		)
		return { value, set, external, dispose }
	})
	set(4)
	flush()
	expect(value()).toBe(4)
	external(null)
	flush()
	set(9)
	flush()
	expect(value()).toBeNull()
	expect(report).toHaveBeenLastCalledWith(9)
	external(undefined)
	flush()
	expect(value()).toBe(4)
	dispose()
})

it('reports disclosure transitions once and skips initial state', () => {
	const onOpen = vi.fn(),
		onClose = vi.fn()
	const {
		state: [opened, actions],
		dispose,
	} = createRoot(dispose => ({ state: createDisclosure(false, { onOpen, onClose }), dispose }))
	flush()
	expect(onClose).not.toHaveBeenCalled()
	actions.open()
	flush()
	actions.open()
	flush()
	expect(opened()).toBe(true)
	expect(onOpen).toHaveBeenCalledTimes(1)
	actions.toggle()
	flush()
	expect(onClose).toHaveBeenCalledTimes(1)
	dispose()
})

it('coalesces values, bounds callback latency and cleans up pending timers', () => {
	vi.useFakeTimers()
	const run = vi.fn(),
		finish = vi.fn()
	const {
		debounced,
		set,
		send,
		final,
		state: [state, setState],
		dispose,
	} = createRoot(dispose => {
		const [value, set] = createSignal(1)
		return {
			debounced: createDebouncedValue(value, 20),
			set,
			send: createDebouncedCallback(run, { delay: 20, maxWait: 30 }),
			final: createDebouncedCallback(finish, { delay: 20, flushOnDispose: true }),
			state: createDebouncedState(0, 20, { leading: true }),
			dispose,
		}
	})
	flush()
	set(2)
	setState(1)
	send('one')
	flush()
	expect(debounced()).toBe(1)
	expect(state()).toBe(1)
	vi.advanceTimersByTime(15)
	setState(2)
	send('two')
	vi.advanceTimersByTime(15)
	flush()
	expect(debounced()).toBe(2)
	expect(run).toHaveBeenCalledExactlyOnceWith('two')
	send('cancelled')
	final('last')
	dispose()
	vi.runAllTimers()
	expect(run).toHaveBeenCalledTimes(1)
	expect(finish).toHaveBeenCalledExactlyOnceWith('last')
})

it('applies batched map actions to the latest state and preserves saved snapshots', () => {
	const {
		state: [map, actions],
		dispose,
	} = createRoot(dispose => ({ state: createMap([['a', 1]]), dispose }))
	const initial = map()
	actions.set('b', 2)
	actions.set('a', 3)
	expect(actions.delete('a')).toBe(true)
	expect(actions.delete('a')).toBe(false)
	flush()
	const edited = map()
	expect([...initial]).toEqual([['a', 1]])
	expect([...edited]).toEqual([['b', 2]])
	expect(initial).not.toHaveProperty('set')
	expect(edited).not.toHaveProperty('delete')
	expect(edited).not.toHaveProperty('clear')
	const visit = vi.fn()
	// oxlint-disable-next-line unicorn/no-array-for-each -- Verify the map passed to ReadonlyMap.forEach callbacks.
	edited.forEach(visit)
	expect(visit).toHaveBeenCalledExactlyOnceWith(2, 'b', edited)
	expect(visit.mock.calls[0]?.[2]).toBe(edited)
	actions.clear()
	flush()
	expect(map().size).toBe(0)
	expect([...edited]).toEqual([['b', 2]])
	dispose()
})

it('tracks controlled pagination and recalculates ranges when the total changes', () => {
	const changed = vi.fn()
	const { pagination, total, external, dispose } = createRoot(dispose => {
		const [count, total] = createSignal(20)
		const [page, external] = createSignal<number | undefined>(undefined)
		return {
			pagination: createPagination({
				get total() {
					return count()
				},
				get page() {
					return page()
				},
				onChange: changed,
			}),
			total,
			external,
			dispose,
		}
	})
	pagination.setPage(10)
	flush()
	expect(pagination.range()).toEqual([1, '...', 9, 10, 11, '...', 20])
	external(2)
	total(3)
	flush()
	pagination.setPage(3)
	expect(pagination.active()).toBe(2)
	expect(pagination.range()).toEqual([1, 2, 3])
	expect(changed).toHaveBeenLastCalledWith(3)
	dispose()
})

it('keeps draft text until commit and remembers the last valid value', () => {
	const { draft, state, dispose } = createRoot(dispose => {
		const [state, set] = createValidatedState(1, n => n > 0)
		const draft = createDraft({
			get value() {
				return state().value
			},
			format: String,
			parse: Number,
			onCommit: set,
		})
		return { draft, state, dispose }
	})
	draft.edit('-1')
	flush()
	expect(draft.text()).toBe('-1')
	expect(state().value).toBe(1)
	draft.commit()
	flush()
	expect(state()).toEqual({ value: -1, lastValidValue: 1, valid: false })
	dispose()
})

it('names the missing context provider', () => {
	const [, read] = createRequiredContext<string>('Menu')
	expect(() => createRoot(read)).toThrow('Must be rendered inside Menu')
})
