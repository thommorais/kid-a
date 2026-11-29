import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DateInput } from './date-input'

const renderInput = (props: React.ComponentProps<typeof DateInput.Root> = {}) =>
	render(
		<DateInput.Root {...props}>
			<DateInput.Field aria-label='Date' />
		</DateInput.Root>,
	)

describe('DateInput', () => {
	it('clears a stale edit and its validation error when the parent resets the date', () => {
		const onValueChange = vi.fn()
		const field = (value: Date | null) => (
			<DateInput.Root value={value} onValueChange={onValueChange}>
				<DateInput.Field />
			</DateInput.Root>
		)
		const view = render(field(new Date(2024, 0, 15)))
		const input = screen.getByRole('textbox') as HTMLInputElement
		fireEvent.change(input, { target: { value: 'invalid' } })
		fireEvent.blur(input)
		expect(input.getAttribute('aria-invalid')).toBe('true')
		view.rerender(field(null))
		expect(input.value).toBe('')
		expect(input.hasAttribute('aria-invalid')).toBe(false)
		fireEvent.blur(input)
		expect(onValueChange).not.toHaveBeenCalled()
		view.rerender(field(new Date(2024, 1, 20)))
		expect(input.value).toBe('02/20/2024')
	})

	it('shows the locale placeholder', () => {
		renderInput({ locale: 'pt-BR' })

		expect(screen.getByLabelText('Date').getAttribute('placeholder')).toBe('dd/mm/yyyy')
	})

	it('commits a valid date on blur and normalizes the text', () => {
		const onValueChange = vi.fn()
		renderInput({ onValueChange })
		const input = screen.getByLabelText('Date') as HTMLInputElement

		fireEvent.change(input, { target: { value: '1-5-2024' } })
		fireEvent.blur(input)

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 0, 5))
		expect(input.value).toBe('01/05/2024')
		expect(input.getAttribute('aria-invalid')).toBeNull()
	})

	it('commits on Enter', () => {
		const onValueChange = vi.fn()
		renderInput({ onValueChange })
		const input = screen.getByLabelText('Date')

		fireEvent.change(input, { target: { value: '2024-03-09' } })
		fireEvent.keyDown(input, { key: 'Enter' })

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 9))
	})

	it('marks invalid text and does not commit, then clears on typing', () => {
		const onValueChange = vi.fn()
		renderInput({ onValueChange })
		const input = screen.getByLabelText('Date')

		fireEvent.change(input, { target: { value: '99/99/2024' } })
		fireEvent.blur(input)

		expect(input.getAttribute('aria-invalid')).toBe('true')
		expect(onValueChange).not.toHaveBeenCalled()

		fireEvent.change(input, { target: { value: '01/01/2024' } })
		expect(input.getAttribute('aria-invalid')).toBeNull()
	})

	it('clears the date when the text is emptied', () => {
		const onValueChange = vi.fn()
		renderInput({ defaultValue: new Date(2024, 0, 15), onValueChange })
		const input = screen.getByLabelText('Date') as HTMLInputElement
		expect(input.value).toBe('01/15/2024')

		fireEvent.change(input, { target: { value: '' } })
		fireEvent.blur(input)

		expect(onValueChange).toHaveBeenCalledWith(null)
	})
})
