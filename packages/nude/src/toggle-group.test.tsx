import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ToggleGroup } from './toggle-group'

describe('ToggleGroup', () => {
	it('selects one item at a time in single mode', () => {
		const onValueChange = vi.fn()
		render(
			<ToggleGroup.Root type='single' defaultValue='list' onValueChange={onValueChange} aria-label='View'>
				<ToggleGroup.Item value='list'>List</ToggleGroup.Item>
				<ToggleGroup.Item value='calendar'>Calendar</ToggleGroup.Item>
			</ToggleGroup.Root>,
		)

		expect(screen.getByRole('radio', { name: 'List' }).getAttribute('aria-checked')).toBe('true')

		fireEvent.click(screen.getByRole('radio', { name: 'Calendar' }))

		expect(screen.getByRole('radio', { name: 'Calendar' }).getAttribute('aria-checked')).toBe('true')
		expect(screen.getByRole('radio', { name: 'List' }).getAttribute('aria-checked')).toBe('false')
		expect(onValueChange).toHaveBeenCalledWith('calendar')
	})

	it('allows several items in multiple mode', () => {
		render(
			<ToggleGroup.Root type='multiple' aria-label='Tags'>
				<ToggleGroup.Item value='a'>A</ToggleGroup.Item>
				<ToggleGroup.Item value='b'>B</ToggleGroup.Item>
			</ToggleGroup.Root>,
		)

		fireEvent.click(screen.getByRole('button', { name: 'A' }))
		fireEvent.click(screen.getByRole('button', { name: 'B' }))

		expect(screen.getByRole('button', { name: 'A' }).getAttribute('aria-pressed')).toBe('true')
		expect(screen.getByRole('button', { name: 'B' }).getAttribute('aria-pressed')).toBe('true')
	})

	it('ignores disabled items', () => {
		const onValueChange = vi.fn()
		render(
			<ToggleGroup.Root type='single' onValueChange={onValueChange} aria-label='View'>
				<ToggleGroup.Item value='a' disabled>
					A
				</ToggleGroup.Item>
			</ToggleGroup.Root>,
		)

		fireEvent.click(screen.getByRole('radio', { name: 'A' }))

		expect(onValueChange).not.toHaveBeenCalled()
	})
})

it('moves the tab stop in RTL without changing selection and respects loop boundaries', () => {
	const change = vi.fn()
	render(
		<ToggleGroup.Root
			type='single'
			defaultValue='a'
			dir='rtl'
			orientation='horizontal'
			loop={false}
			onValueChange={change}
		>
			<ToggleGroup.Item value='a'>A</ToggleGroup.Item>
			<ToggleGroup.Item value='b' disabled>
				B
			</ToggleGroup.Item>
			<ToggleGroup.Item value='c' asChild>
				<button>C</button>
			</ToggleGroup.Item>
		</ToggleGroup.Root>,
	)
	const [a, b, c] = screen.getAllByRole('radio')
	expect([a!.tabIndex, b!.tabIndex, c!.tabIndex]).toEqual([0, -1, -1])
	a!.focus()
	fireEvent.keyDown(a!, { key: 'ArrowDown' })
	expect(document.activeElement).toBe(a)
	fireEvent.keyDown(a!, { key: 'ArrowLeft' })
	expect(document.activeElement).toBe(c)
	expect(c!.tabIndex).toBe(0)
	expect(a!.tabIndex).toBe(-1)
	fireEvent.keyDown(c!, { key: 'ArrowLeft' })
	expect(document.activeElement).toBe(c)
	expect(change).not.toHaveBeenCalled()
	fireEvent.click(a!)
	expect(change).toHaveBeenCalledExactlyOnceWith('')
	expect(a!.dataset.state).toBe('off')
})

it('skips hidden items and keeps the tab stop valid when the selected item is removed', () => {
	const view = (show: boolean) => (
		<ToggleGroup.Root type='multiple' value={['a']}>
			{show && <ToggleGroup.Item value='a'>A</ToggleGroup.Item>}
			<ToggleGroup.Item value='b' hidden>
				B
			</ToggleGroup.Item>
			<ToggleGroup.Item value='c'>C</ToggleGroup.Item>
		</ToggleGroup.Root>
	)
	const { rerender } = render(view(true))
	const first = screen.getByText('A')
	first.focus()
	fireEvent.keyDown(first, { key: 'ArrowRight' })
	expect(document.activeElement).toBe(screen.getByText('C'))
	rerender(view(false))
	expect(screen.getByText('C').tabIndex).toBe(0)
})

it('keeps every button tabbable when rovingFocus is off and respects controlled values', () => {
	const change = vi.fn()
	render(
		<ToggleGroup.Root type='multiple' value={['a']} onValueChange={change} rovingFocus={false}>
			<ToggleGroup.Item value='a'>A</ToggleGroup.Item>
			<ToggleGroup.Item value='b'>B</ToggleGroup.Item>
		</ToggleGroup.Root>,
	)
	const a = screen.getByText('A')
	a.focus()
	fireEvent.keyDown(a, { key: 'ArrowRight' })
	expect(document.activeElement).toBe(a)
	expect(screen.getByText('B').tabIndex).toBe(0)
	fireEvent.click(a)
	expect(change).toHaveBeenCalledWith([])
	expect(a.dataset.state).toBe('on')
})
