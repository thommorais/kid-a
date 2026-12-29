import { fireEvent, render, screen } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import { DropdownMenu as Menu } from './dropdown-menu'
import { Select } from './select'
import { NavigationMenu as Nav } from './navigation-menu'

it('skips disabled items and types ahead before selecting by keyboard', () => {
	const pick = vi.fn()
	render(
		<Menu.Root>
			<Menu.Trigger>Open</Menu.Trigger>
			<Menu.Content>
				<Menu.Item>Alpha</Menu.Item>
				<Menu.Item disabled>Beta</Menu.Item>
				<Menu.Item onSelect={pick}>Bravo</Menu.Item>
			</Menu.Content>
		</Menu.Root>,
	)
	fireEvent.keyDown(screen.getByText('Open'), { key: 'ArrowDown' })
	expect(document.activeElement).toBe(screen.getByText('Alpha'))
	fireEvent.keyDown(document.activeElement!, { key: 'b' })
	expect(document.activeElement).toBe(screen.getByText('Bravo'))
	fireEvent.keyDown(document.activeElement!, { key: 'Enter' })
	expect(pick).toHaveBeenCalledOnce()
	expect(screen.queryByRole('menu')).toBeNull()
})
it('keeps a prevented checkbox menu open and dismisses nested menus one at a time', () => {
	const toggle = vi.fn()
	render(
		<Menu.Root defaultOpen>
			<Menu.Content>
				<Menu.CheckboxItem onCheckedChange={toggle} onSelect={e => e.preventDefault()}>
					Pin
				</Menu.CheckboxItem>
				<Menu.Sub>
					<Menu.SubTrigger>More</Menu.SubTrigger>
					<Menu.SubContent>
						<Menu.Item>Copy</Menu.Item>
					</Menu.SubContent>
				</Menu.Sub>
			</Menu.Content>
		</Menu.Root>,
	)
	fireEvent.click(screen.getByText('Pin'))
	expect(toggle).toHaveBeenCalledWith(true)
	fireEvent.keyDown(screen.getByText('More'), { key: 'ArrowRight' })
	expect(screen.getAllByRole('menu')).toHaveLength(2)
	fireEvent.keyDown(screen.getByText('Copy'), { key: 'Escape' })
	expect(screen.getAllByRole('menu')).toHaveLength(1)
})
it('submits and resets the selected value and supports closed typeahead', () => {
	render(
		<form aria-label='Settings'>
			<Select.Root name='period' defaultValue='a'>
				<Select.Trigger>
					<Select.Value />
				</Select.Trigger>
				<Select.Content>
					<Select.Item value='a'>Alpha</Select.Item>
					<Select.Item value='b'>Bravo</Select.Item>
				</Select.Content>
			</Select.Root>
		</form>,
	)
	const form = screen.getByRole<HTMLFormElement>('form')
	expect(new FormData(form).get('period')).toBe('a')
	fireEvent.keyDown(screen.getByRole('combobox'), { key: 'b' })
	expect(new FormData(form).get('period')).toBe('b')
	fireEvent.reset(form)
	expect(new FormData(form).get('period')).toBe('a')
})
it('opens navigation content inside the shared viewport and restores focus', () => {
	render(
		<Nav.Root>
			<Nav.List>
				<Nav.Item>
					<Nav.Trigger>Explore</Nav.Trigger>
					<Nav.Content>
						<Nav.Link href='/'>Home</Nav.Link>
					</Nav.Content>
				</Nav.Item>
			</Nav.List>
		</Nav.Root>,
	)
	fireEvent.keyDown(screen.getByText('Explore'), { key: 'ArrowDown' })
	expect(screen.getByText('Home').closest('[data-slot=navigation-menu-viewport]')).toBeTruthy()
	fireEvent.keyDown(screen.getByText('Home'), { key: 'Escape' })
	expect(document.activeElement).toBe(screen.getByText('Explore'))
})

it('respects nonmodal menus and restores the background after a modal menu', () => {
	const { container, rerender } = render(
		<Menu.Root defaultOpen modal={false}>
			<Menu.Content>
				<Menu.Item>Save</Menu.Item>
			</Menu.Content>
		</Menu.Root>,
	)
	expect(container.hasAttribute('inert')).toBe(false)
	rerender(
		<Menu.Root defaultOpen modal>
			<Menu.Content>
				<Menu.Item>Save</Menu.Item>
			</Menu.Content>
		</Menu.Root>,
	)
	expect(container.hasAttribute('inert')).toBe(true)
	fireEvent.keyDown(screen.getByText('Save'), { key: 'Escape' })
	expect(container.hasAttribute('inert')).toBe(false)
})
