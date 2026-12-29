import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Accordion } from './accordion'

vi.mock('animejs', () => ({ animate: vi.fn() }))

const renderAccordion = (type: 'single' | 'multiple' = 'single') => {
	const props =
		type === 'single'
			? { type: 'single' as const, collapsible: true as const, defaultValue: 'a' }
			: { type: 'multiple' as const, defaultValue: ['a'] }

	return render(
		<Accordion.Root {...props}>
			<Accordion.Item value='a'>
				<Accordion.Trigger>First</Accordion.Trigger>
				<Accordion.Content>Body A</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value='b'>
				<Accordion.Trigger>Second</Accordion.Trigger>
				<Accordion.Content>Body B</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>,
	)
}

describe('Accordion', () => {
	it('opens the default item only', () => {
		renderAccordion()

		expect(screen.getByText('Body A')).toBeTruthy()
		expect(screen.queryByText('Body B')).toBeNull()
		expect(screen.getByRole('button', { name: 'First' }).getAttribute('aria-expanded')).toBe('true')
	})

	it('closes the open item when another opens in single mode', () => {
		renderAccordion()

		fireEvent.click(screen.getByRole('button', { name: 'Second' }))

		expect(screen.getByText('Body B')).toBeTruthy()
		expect(screen.queryByText('Body A')).toBeNull()
	})

	it('collapses the open item when collapsible', () => {
		renderAccordion()

		fireEvent.click(screen.getByRole('button', { name: 'First' }))

		expect(screen.queryByText('Body A')).toBeNull()
	})

	it('keeps several items open in multiple mode', () => {
		renderAccordion('multiple')

		fireEvent.click(screen.getByRole('button', { name: 'Second' }))

		expect(screen.getByText('Body A')).toBeTruthy()
		expect(screen.getByText('Body B')).toBeTruthy()
	})
})

it('moves between enabled headings in RTL without toggling or wrapping when loop is off', () => {
	const change = vi.fn()
	render(
		<Accordion.Root
			type='single'
			defaultValue='a'
			orientation='horizontal'
			dir='rtl'
			loop={false}
			onValueChange={change}
		>
			<Accordion.Item value='a'>
				<Accordion.Trigger>A</Accordion.Trigger>
				<Accordion.Content>Panel</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value='b' disabled>
				<Accordion.Trigger>B</Accordion.Trigger>
			</Accordion.Item>
			<Accordion.Item value='c'>
				<Accordion.Trigger>C</Accordion.Trigger>
			</Accordion.Item>
		</Accordion.Root>,
	)
	const a = screen.getByText('A')
	const c = screen.getByText('C')
	expect(a.getAttribute('aria-disabled')).toBe('true')
	expect(screen.getByRole('region', { name: 'A' }).id).toBe(a.getAttribute('aria-controls'))
	fireEvent.click(a)
	a.focus()
	fireEvent.keyDown(a, { key: 'ArrowLeft' })
	expect(document.activeElement).toBe(c)
	fireEvent.keyDown(c, { key: 'ArrowLeft' })
	expect(document.activeElement).toBe(c)
	fireEvent.keyDown(c, { key: 'Home' })
	expect(document.activeElement).toBe(a)
	expect(change).not.toHaveBeenCalled()
})

it('keeps nested navigation within its own accordion and respects controlled multiple values', () => {
	const change = vi.fn()
	render(
		<Accordion.Root type='multiple' value={['outer']} onValueChange={change}>
			<Accordion.Item value='outer'>
				<Accordion.Trigger>Outer</Accordion.Trigger>
				<Accordion.Content>
					<Accordion.Root type='single'>
						<Accordion.Item value='inner'>
							<Accordion.Trigger>Inner</Accordion.Trigger>
						</Accordion.Item>
					</Accordion.Root>
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value='last'>
				<Accordion.Trigger>Last</Accordion.Trigger>
			</Accordion.Item>
		</Accordion.Root>,
	)
	const outer = screen.getByText('Outer')
	outer.focus()
	fireEvent.keyDown(outer, { key: 'ArrowDown' })
	expect(document.activeElement).toBe(screen.getByText('Last'))
	fireEvent.click(outer)
	expect(change).toHaveBeenCalledWith([])
	expect(outer.getAttribute('aria-expanded')).toBe('true')
})
