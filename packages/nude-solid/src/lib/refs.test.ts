import { describe, expect, it, vi } from 'vitest'
import { mergeRefs } from './refs.js'

describe('mergeRefs', () => {
	it('calls every callback ref in order', () => {
		const calls: string[] = []
		const element = document.createElement('div')
		mergeRefs<HTMLDivElement>(
			() => calls.push('a'),
			() => calls.push('b'),
		)(element)
		expect(calls).toEqual(['a', 'b'])
	})

	it('flattens nested ref arrays', () => {
		const first = vi.fn()
		const second = vi.fn()
		const element = document.createElement('div')
		mergeRefs<HTMLDivElement>([first, [second]])(element)
		expect(first).toHaveBeenCalledWith(element)
		expect(second).toHaveBeenCalledWith(element)
	})

	it('skips missing and non-callback refs', () => {
		const callback = vi.fn()
		const element = document.createElement('div')
		expect(() => mergeRefs<HTMLDivElement>(undefined, element, callback)(element)).not.toThrow()
		expect(callback).toHaveBeenCalledOnce()
	})
})
