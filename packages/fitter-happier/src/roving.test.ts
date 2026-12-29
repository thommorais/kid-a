import { describe, expect, it } from 'vitest'
import { moveFocus, rovingStop, typeahead } from './roving.js'

const none = [false, false, false, false]

describe('moveFocus', () => {
	it('moves down and up a vertical list', () => {
		expect(moveFocus({ current: 1, key: 'ArrowDown', disabled: none, orientation: 'vertical' })).toBe(2)
		expect(moveFocus({ current: 1, key: 'ArrowUp', disabled: none, orientation: 'vertical' })).toBe(0)
	})

	it('ignores keys of the other orientation', () => {
		expect(moveFocus({ current: 1, key: 'ArrowRight', disabled: none, orientation: 'vertical' })).toBeUndefined()
		expect(moveFocus({ current: 1, key: 'ArrowDown', disabled: none, orientation: 'horizontal' })).toBeUndefined()
	})

	it('accepts both axes when there is no orientation', () => {
		expect(moveFocus({ current: 1, key: 'ArrowRight', disabled: none })).toBe(2)
		expect(moveFocus({ current: 1, key: 'ArrowUp', disabled: none })).toBe(0)
	})

	it('reverses left and right for right-to-left text', () => {
		expect(moveFocus({ current: 1, key: 'ArrowRight', disabled: none, orientation: 'horizontal', dir: 'rtl' })).toBe(0)
	})

	it('wraps around when looping', () => {
		expect(moveFocus({ current: 3, key: 'ArrowDown', disabled: none, orientation: 'vertical' })).toBe(0)
		expect(moveFocus({ current: 0, key: 'ArrowUp', disabled: none, orientation: 'vertical' })).toBe(3)
	})

	it('stops at the ends without looping', () => {
		expect(moveFocus({ current: 3, key: 'ArrowDown', disabled: none, orientation: 'vertical', loop: false })).toBe(3)
	})

	it('skips disabled items', () => {
		const disabled = [false, true, true, false]
		expect(moveFocus({ current: 0, key: 'ArrowDown', disabled, orientation: 'vertical' })).toBe(3)
	})

	it('jumps to the first and last enabled items', () => {
		const disabled = [true, false, false, true]
		expect(moveFocus({ current: 2, key: 'Home', disabled })).toBe(1)
		expect(moveFocus({ current: 1, key: 'End', disabled })).toBe(2)
	})

	it('starts at the first or last item when nothing has focus', () => {
		expect(moveFocus({ current: -1, key: 'ArrowDown', disabled: none, orientation: 'vertical' })).toBe(0)
		expect(moveFocus({ current: -1, key: 'ArrowUp', disabled: none, orientation: 'vertical' })).toBe(3)
	})

	it('keeps the current item when every item is disabled', () => {
		expect(moveFocus({ current: 0, key: 'ArrowDown', disabled: [true, true] })).toBe(0)
	})
})

describe('typeahead', () => {
	const labels = ['Apple', 'Banana', 'Blueberry', 'Cherry']
	const disabled = [false, false, false, false]

	it('finds the next item that starts with the query', () => {
		expect(typeahead({ labels, disabled, query: 'b', current: -1 })).toBe(1)
	})

	it('cycles through items that share a first letter', () => {
		expect(typeahead({ labels, disabled, query: 'b', current: 1 })).toBe(2)
		expect(typeahead({ labels, disabled, query: 'b', current: 2 })).toBe(1)
	})

	it('matches a longer query from the current item', () => {
		expect(typeahead({ labels, disabled, query: 'blu', current: 1 })).toBe(2)
	})

	it('ignores case and disabled items', () => {
		expect(typeahead({ labels, disabled: [false, true, false, false], query: 'B', current: -1 })).toBe(2)
	})

	it('returns undefined when nothing matches', () => {
		expect(typeahead({ labels, disabled, query: 'z', current: 0 })).toBeUndefined()
	})
})

describe('rovingStop', () => {
	const item = (key: string, extra: { disabled?: boolean; preferred?: boolean } = {}) => ({
		key,
		disabled: extra.disabled ?? false,
		preferred: extra.preferred ?? false,
	})

	it('gives the stop to the remembered item', () => {
		expect(rovingStop([item('a'), item('b', { preferred: true }), item('c')], 'c')).toBe('c')
	})

	it('falls back to the first enabled preferred item', () => {
		expect(rovingStop([item('a'), item('b', { preferred: true }), item('c', { preferred: true })])).toBe('b')
	})

	it('skips a preferred item that is disabled', () => {
		expect(rovingStop([item('a', { preferred: true, disabled: true }), item('b')])).toBe('b')
	})

	it('takes the first enabled item when none is preferred', () => {
		expect(rovingStop([item('a', { disabled: true }), item('b'), item('c')])).toBe('b')
	})

	it('skips a remembered item that became disabled', () => {
		expect(rovingStop([item('a'), item('b', { disabled: true })], 'b')).toBe('a')
	})

	it('ignores a remembered key that is gone', () => {
		expect(rovingStop([item('a'), item('b')], 'z')).toBe('a')
	})

	it('falls back to a disabled item when every item is disabled', () => {
		expect(rovingStop([item('a', { disabled: true }), item('b', { disabled: true })])).toBe('a')
	})

	it('skips an item that cannot take focus', () => {
		expect(rovingStop([{ ...item('a'), focusable: false }, item('b')])).toBe('b')
	})

	it('skips a remembered item that cannot take focus', () => {
		expect(rovingStop([item('a'), { ...item('b'), focusable: false }], 'b')).toBe('a')
	})

	it('skips a preferred item that cannot take focus', () => {
		expect(rovingStop([item('a'), { ...item('b', { preferred: true }), focusable: false }])).toBe('a')
	})

	it('ignores focusability when no item can take focus', () => {
		expect(
			rovingStop([
				{ ...item('a'), focusable: false },
				{ ...item('b', { preferred: true }), focusable: false },
			]),
		).toBe('b')
	})

	it('has no stop without items', () => {
		expect(rovingStop([])).toBeNull()
	})
})
