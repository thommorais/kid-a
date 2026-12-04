import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ButtonGroup } from './button-group'

describe('ButtonGroup', () => {
	it('is a horizontal group by default', () => {
		render(
			<ButtonGroup.Root aria-label='Text style'>
				<button type='button'>Bold</button>
				<ButtonGroup.Text>or</ButtonGroup.Text>
				<button type='button'>Italic</button>
			</ButtonGroup.Root>,
		)
		const group = screen.getByRole('group', { name: 'Text style' })

		expect(group.dataset.slot).toBe('button-group')
		expect(group.dataset.orientation).toBe('horizontal')
		expect(screen.getByText('or').dataset.slot).toBe('button-group-text')
	})

	it('turns its separator across the group', () => {
		render(
			<ButtonGroup.Root orientation='vertical'>
				<ButtonGroup.Separator data-testid='separator' />
			</ButtonGroup.Root>,
		)
		const separator = screen.getByTestId('separator')

		expect(separator.dataset.slot).toBe('button-group-separator')
		expect(separator.dataset.orientation).toBe('horizontal')
	})

	it('gives a horizontal group a vertical separator, unless told otherwise', () => {
		render(
			<ButtonGroup.Root>
				<ButtonGroup.Separator data-testid='auto' />
				<ButtonGroup.Separator data-testid='forced' orientation='horizontal' />
			</ButtonGroup.Root>,
		)

		expect(screen.getByTestId('auto').dataset.orientation).toBe('vertical')
		expect(screen.getByTestId('forced').dataset.orientation).toBe('horizontal')
	})

	it('throws when a separator has no group', () => {
		expect(() => render(<ButtonGroup.Separator />)).toThrow(/ButtonGroup.Root/)
	})
})
