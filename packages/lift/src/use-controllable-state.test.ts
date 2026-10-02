import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useControllableState } from './use-controllable-state'

describe('useControllableState', () => {
	it('starts from defaultValue and updates itself when uncontrolled', () => {
		const onChange = vi.fn<(value: number) => void>()
		const { result } = renderHook(() => useControllableState<number>(undefined, 1, onChange))

		act(() => result.current[1](2))

		expect(result.current[0]).toBe(2)
		expect(onChange).toHaveBeenCalledExactlyOnceWith(2)
	})

	it('follows the value prop and only reports changes when controlled', () => {
		const onChange = vi.fn<(value: number) => void>()
		const { result, rerender } = renderHook(({ value }) => useControllableState(value, 0, onChange), {
			initialProps: { value: 1 },
		})

		act(() => result.current[1](2))
		expect(result.current[0]).toBe(1)
		expect(onChange).toHaveBeenCalledExactlyOnceWith(2)

		rerender({ value: 2 })
		expect(result.current[0]).toBe(2)
	})

	it('treats null as a controlled empty value', () => {
		const { result } = renderHook(() => useControllableState<number>(null, 1))

		act(() => result.current[1](2))

		expect(result.current[0]).toBeNull()
	})
})
