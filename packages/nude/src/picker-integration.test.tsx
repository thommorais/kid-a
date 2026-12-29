import { fireEvent, render, screen } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import { Drawer } from './drawer'
import { CommandPalette as Palette } from './command-palette'

it('supports native drawers and a drag threshold without intercepting form controls', () => {
	render(
		<Drawer.Root defaultOpen>
			<Drawer.Content>
				<Drawer.Title>Drawer</Drawer.Title>
				<input aria-label='Name' />
			</Drawer.Content>
		</Drawer.Root>,
	)
	const panel = screen.getByRole('dialog')
	expect(panel.closest('dialog')?.open).toBe(true)
	Object.defineProperty(panel, 'offsetHeight', { value: 400 })
	const drag = (target: HTMLElement, clientY: number) => {
		fireEvent.pointerDown(target, { pointerId: 2, clientY: 0, button: 0 })
		fireEvent.pointerMove(target, { pointerId: 2, clientY })
		fireEvent.pointerUp(target, { pointerId: 2, clientY })
	}
	drag(screen.getByRole('textbox'), 200)
	drag(panel, 10)
	expect(screen.getByRole('dialog')).toBe(panel)
	drag(panel, 180)
	expect(screen.queryByRole('dialog')).toBeNull()
})
it('keeps keyboard selection on enabled results and associates the search field with the list', () => {
	const select = vi.fn()
	render(
		<Palette.Root defaultOpen onSelect={select}>
			<Palette.Content>
				<Palette.Frame label='Actions'>
					<Palette.Input />
					<Palette.List>
						<Palette.Item value='a'>Alpha</Palette.Item>
						<Palette.Item value='b' disabled>
							Beta
						</Palette.Item>
						<Palette.Item value='c'>Copy</Palette.Item>
					</Palette.List>
				</Palette.Frame>
			</Palette.Content>
		</Palette.Root>,
	)
	const input = screen.getByRole('combobox')
	expect(input.getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id)
	fireEvent.keyDown(input, { key: 'ArrowDown' })
	expect(input.getAttribute('aria-activedescendant')).toBe(screen.getByText('Copy').id)
	fireEvent.keyDown(input, { key: 'Enter' })
	expect(select).toHaveBeenCalledWith('c')
	expect(screen.queryByRole('dialog')).toBeNull()
})
