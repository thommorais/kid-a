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
})

describe('DropdownMenu radio items', () => {
	const renderRadio = (onValueChange = vi.fn()) =>
		render(
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>Sort</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.RadioGroup value='newest' onValueChange={onValueChange}>
						<DropdownMenu.RadioItem value='newest' className='custom'>
							Newest
							<DropdownMenu.ItemIndicator data-testid='indicator' />
						</DropdownMenu.RadioItem>
						<DropdownMenu.RadioItem value='oldest'>
							Oldest
							<DropdownMenu.ItemIndicator data-testid='indicator' />
						</DropdownMenu.RadioItem>
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>,
		)

	const openSort = () => fireEvent.keyDown(screen.getByRole('button', { name: 'Sort' }), { key: 'Enter' })

	it('checks the item of the current value and shows its indicator only', () => {
		renderRadio()
		openSort()

		expect(screen.getByRole('menuitemradio', { name: 'Newest' }).getAttribute('aria-checked')).toBe('true')
		expect(screen.getByRole('menuitemradio', { name: 'Oldest' }).getAttribute('aria-checked')).toBe('false')
		expect(screen.getAllByTestId('indicator')).toHaveLength(1)
		expect(screen.getByTestId('indicator').querySelector('svg')).toBeTruthy()
	})

	it('reports the chosen value and keeps the caller class', () => {
		const onValueChange = vi.fn()
		renderRadio(onValueChange)
		openSort()

		expect(screen.getByRole('menuitemradio', { name: 'Newest' }).classList.contains('custom')).toBe(true)

		fireEvent.click(screen.getByRole('menuitemradio', { name: 'Oldest' }))

		expect(onValueChange).toHaveBeenCalledWith('oldest')
	})
})
