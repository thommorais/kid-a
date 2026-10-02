import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useDraft } from './use-draft'

const setup = (onCommit = vi.fn<(value: number) => void>()) =>
	renderHook(() =>
		useDraft<number>({
			value: 5,
			format: String,
			parse: text => (Number.isFinite(Number(text)) && text !== '' ? Number(text) : undefined),
			onCommit,
		}),
	)

describe('useDraft', () => {
	it('shows the formatted value until something is typed', () => {
		const { result } = setup()

		expect(result.current.text).toBe('5')
		act(() => result.current.edit('12'))
		expect(result.current.text).toBe('12')
	})

	it('commits the parsed text and goes back to the formatted value', () => {
		const onCommit = vi.fn<(value: number) => void>()
		const { result } = setup(onCommit)

		act(() => result.current.edit('12'))
		act(() => result.current.commit())

		expect(onCommit).toHaveBeenCalledExactlyOnceWith(12)
		expect(result.current.text).toBe('5')
	})

	it('keeps the old value when the text is rejected or discarded', () => {
		const onCommit = vi.fn<(value: number) => void>()
		const { result } = setup(onCommit)

		act(() => result.current.edit('abc'))
		act(() => result.current.commit())
		act(() => result.current.edit('7'))
		act(() => result.current.discard())

		expect(onCommit).not.toHaveBeenCalled()
		expect(result.current.text).toBe('5')
	})
})
