import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DropdownMenu } from './dropdown-menu'

const renderMenu = (onSelect?: () => void) =>
	render(
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
			<DropdownMenu.Content>
				<DropdownMenu.Label>Report</DropdownMenu.Label>
				<DropdownMenu.Item onSelect={onSelect}>Rename</DropdownMenu.Item>
				<DropdownMenu.Separator />
				<DropdownMenu.Item disabled>Delete</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>,
	)

const open = () => fireEvent.keyDown(screen.getByRole('button', { name: 'Actions' }), { key: 'Enter' })

describe('DropdownMenu', () => {
	it('is closed until opened', () => {
		renderMenu()

		expect(screen.queryByRole('menu')).toBeNull()
		expect(screen.getByRole('button', { name: 'Actions' }).getAttribute('aria-expanded')).toBe('false')
	})

	it('opens with the keyboard and lists the items', () => {
		renderMenu()

		open()

		expect(screen.getByRole('menu')).toBeTruthy()
		expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toEqual(['Rename', 'Delete'])
	})

	it('runs onSelect and closes when an item is chosen', () => {
		const onSelect = vi.fn()
		renderMenu(onSelect)

		open()
		fireEvent.click(screen.getByRole('menuitem', { name: 'Rename' }))

		expect(onSelect).toHaveBeenCalledTimes(1)
		expect(screen.queryByRole('menu')).toBeNull()
	})

	it('does not select a disabled item', () => {
		const onSelect = vi.fn()
		renderMenu(onSelect)

		open()
		fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

		expect(onSelect).not.toHaveBeenCalled()
	})

	const renderSwitcher = (onValueChange?: (value: string) => void) =>
		render(
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.RadioGroup value='helena' onValueChange={onValueChange} aria-label='Child'>
						<DropdownMenu.RadioItem value='helena'>
							Helena
							<DropdownMenu.ItemIndicator data-testid='helena-indicator' />
						</DropdownMenu.RadioItem>
						<DropdownMenu.RadioItem value='tom'>
							Tom
							<DropdownMenu.ItemIndicator data-testid='tom-indicator' />
						</DropdownMenu.RadioItem>
					</DropdownMenu.RadioGroup>
					<DropdownMenu.Separator />
					<DropdownMenu.Item>Add child</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>,
		)

	it('has radio items that show which one is chosen, next to plain items', () => {
		renderSwitcher()

		open()
		const radios = screen.getAllByRole('menuitemradio')

		expect(screen.getByRole('group', { name: 'Child' }).dataset.slot).toBe('dropdown-menu-radio-group')
		expect(radios.map(radio => [radio.textContent, radio.getAttribute('aria-checked'), radio.dataset.slot])).toEqual([
			['Helena', 'true', 'dropdown-menu-radio-item'],
			['Tom', 'false', 'dropdown-menu-radio-item'],
		])
		expect(screen.getByRole('menuitem', { name: 'Add child' })).toBeTruthy()
	})

	it('reports the chosen radio item and closes', () => {
		const onValueChange = vi.fn()
		renderSwitcher(onValueChange)

		open()
		fireEvent.click(screen.getByRole('menuitemradio', { name: 'Tom' }))

		expect(onValueChange).toHaveBeenCalledWith('tom')
		expect(screen.queryByRole('menu')).toBeNull()
	})

	it('mounts the item indicator only in the chosen radio item', () => {
		renderSwitcher()

		open()

		expect(screen.getByTestId('helena-indicator').dataset.slot).toBe('dropdown-menu-item-indicator')
		expect(screen.queryByTestId('tom-indicator')).toBeNull()
	})
})
