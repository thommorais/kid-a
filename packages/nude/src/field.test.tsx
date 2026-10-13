import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Field } from './field'

const renderField = (invalid = false) =>
	render(
		<Field.Root invalid={invalid}>
			<Field.Frame data-testid='frame'>
				<Field.Label>Title</Field.Label>
				<Field.Control>
					<input />
				</Field.Control>
				<Field.Action data-testid='action'>
					<button type='button'>Edit</button>
				</Field.Action>
			</Field.Frame>
		</Field.Root>,
	)

describe('Field', () => {
	it('has a frame that holds the label, the control and an action', () => {
		renderField()
		const frame = screen.getByTestId('frame')

		expect(frame.dataset.slot).toBe('field-frame')
		expect(frame.contains(screen.getByLabelText('Title'))).toBe(true)
		expect(frame.contains(screen.getByRole('button', { name: 'Edit' }))).toBe(true)
		expect(screen.getByTestId('action').dataset.slot).toBe('field-action')
	})

	it('marks the frame as invalid with the field', () => {
		renderField(true)

		expect(screen.getByTestId('frame').dataset.invalid).toBe('true')
	})

	it('leaves the frame unmarked while the field is valid', () => {
		renderField()

		expect(screen.getByTestId('frame').dataset.invalid).toBeUndefined()
	})
})
