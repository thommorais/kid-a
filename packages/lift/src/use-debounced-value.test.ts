import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebouncedValue } from './use-debounced-value'

describe('useDebouncedValue', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('returns the initial value immediately', () => {
		const { result } = renderHook(() => useDebouncedValue('a', 100))

		expect(result.current).toBe('a')
	})

	it('updates only after the delay has passed without changes', () => {
		const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 100), {
			initialProps: { value: 'a' },
		})

		rerender({ value: 'b' })
		act(() => vi.advanceTimersByTime(80))
		rerender({ value: 'c' })
		act(() => vi.advanceTimersByTime(80))
		expect(result.current).toBe('a')

		act(() => vi.advanceTimersByTime(20))
		expect(result.current).toBe('c')
	})
})
