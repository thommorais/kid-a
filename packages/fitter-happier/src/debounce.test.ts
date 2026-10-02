import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { debounce } from './debounce'

describe('debounce', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('calls the function once, after the wait, with the last arguments', () => {
		const fn = vi.fn<(value: string) => void>()
		const debounced = debounce(fn, 100)

		debounced('a')
		debounced('b')
		vi.advanceTimersByTime(99)
		expect(fn).not.toHaveBeenCalled()

		vi.advanceTimersByTime(1)
		expect(fn).toHaveBeenCalledExactlyOnceWith('b')
	})

	it('restarts the wait on every call', () => {
		const fn = vi.fn<() => void>()
		const debounced = debounce(fn, 100)

		debounced()
		vi.advanceTimersByTime(80)
		debounced()
		vi.advanceTimersByTime(80)
		expect(fn).not.toHaveBeenCalled()

		vi.advanceTimersByTime(20)
		expect(fn).toHaveBeenCalledOnce()
	})

	it('does not call the function after cancel', () => {
		const fn = vi.fn<() => void>()
		const debounced = debounce(fn, 100)

		debounced()
		debounced.cancel()
		vi.advanceTimersByTime(100)

		expect(fn).not.toHaveBeenCalled()
	})
})
