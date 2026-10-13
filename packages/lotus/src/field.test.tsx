import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Field } from './field'
import { Input } from './input'

const renderInset = (props: { invalid?: boolean } = {}) =>
	render(
		<Field.Root {...props}>
			<Field.Frame data-testid='frame' className='custom'>
				<Field.Label>Batch</Field.Label>
				<Field.Control>
					<Input defaultValue='1234F' />
				</Field.Control>
				<Field.Action>
					<button type='button'>Confirm</button>
				</Field.Action>
			</Field.Frame>
			<Field.Error>Check the batch.</Field.Error>
		</Field.Root>,
	)

describe('Field.Frame', () => {
	it('labels the control inside the frame', () => {
		renderInset()

		expect(screen.getByLabelText<HTMLInputElement>('Batch').value).toBe('1234F')
	})

	it('holds the action next to the control', () => {
		renderInset()

		const frame = screen.getByTestId('frame')

		expect(frame.contains(screen.getByRole('button', { name: 'Confirm' }))).toBe(true)
		expect(frame.contains(screen.getByLabelText('Batch'))).toBe(true)
	})

	it('keeps the caller class', () => {
		renderInset()

		expect(screen.getByTestId('frame').classList.contains('custom')).toBe(true)
	})

	it('is not marked invalid by default', () => {
		renderInset()

		expect(screen.getByTestId('frame').hasAttribute('data-invalid')).toBe(false)
		expect(screen.queryByRole('alert')).toBeNull()
	})

	it('marks the frame and the control when the field is invalid', () => {
		renderInset({ invalid: true })

		const control = screen.getByLabelText('Batch')

		expect(screen.getByTestId('frame').hasAttribute('data-invalid')).toBe(true)
		expect(control.getAttribute('aria-invalid')).toBe('true')
		expect(control.getAttribute('aria-describedby')).toContain(screen.getByRole('alert').id)
	})
})
