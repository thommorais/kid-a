import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Label } from './label'

describe('Label', () => {
	it('names its control', () => {
		render(
			<>
				<Label.Root htmlFor='email'>Email</Label.Root>
				<input id='email' />
			</>,
		)

		expect(screen.getByLabelText('Email').id).toBe('email')
		expect(screen.getByText('Email').dataset.slot).toBe('label')
	})

	it('copies the state of the control it points to', () => {
		render(
			<>
				<Label.Root htmlFor='email'>Email</Label.Root>
				<input id='email' required disabled readOnly aria-invalid='true' />
			</>,
		)
		const label = screen.getByText('Email')

		expect(label.dataset.required).toBe('')
		expect(label.dataset.disabled).toBe('')
		expect(label.dataset.readonly).toBe('')
		expect(label.dataset.invalid).toBe('')
	})

	it('finds a control nested inside it', () => {
		render(
			<Label.Root data-testid='label'>
				Agree <input type='checkbox' required />
			</Label.Root>,
		)

		expect(screen.getByTestId('label').dataset.required).toBe('')
	})

	it('follows changes to the control', async () => {
		const { rerender } = render(
			<>
				<Label.Root htmlFor='email'>Email</Label.Root>
				<input id='email' />
			</>,
		)
		const label = screen.getByText('Email')
		expect(label.dataset.disabled).toBeUndefined()

		rerender(
			<>
				<Label.Root htmlFor='email'>Email</Label.Root>
				<input id='email' disabled />
			</>,
		)

		await waitFor(() => expect(label.dataset.disabled).toBe(''))
	})

	it('reads the control again after the user edits it', () => {
		render(
			<>
				<Label.Root htmlFor='code'>Code</Label.Root>
				<input id='code' />
			</>,
		)
		const input = screen.getByLabelText('Code')
		input.setAttribute('aria-invalid', 'true')
		fireEvent.input(input)

		expect(screen.getByText('Code').dataset.invalid).toBe('')
	})

	it('shows the required indicator only for a required control', () => {
		const { rerender } = render(
			<>
				<Label.Root htmlFor='name'>
					Name <Label.Indicator when='required'>*</Label.Indicator>
				</Label.Root>
				<input id='name' required />
			</>,
		)
		const indicator = screen.getByText('*')

		expect(indicator.dataset.slot).toBe('label-indicator')
		expect(indicator.dataset.indicator).toBe('required')
		expect(indicator.getAttribute('aria-hidden')).toBe('true')

		rerender(
			<>
				<Label.Root htmlFor='name'>
					Name <Label.Indicator when='required'>*</Label.Indicator>
				</Label.Root>
				<input id='name' />
			</>,
		)

		return waitFor(() => expect(screen.queryByText('*')).toBeNull())
	})

	it('shows the optional indicator only for a control that is not required', () => {
		render(
			<>
				<Label.Root htmlFor='nick'>
					Nickname <Label.Indicator when='optional'>Optional</Label.Indicator>
				</Label.Root>
				<input id='nick' />
				<Label.Root htmlFor='mail'>
					Mail <Label.Indicator when='optional'>Not needed</Label.Indicator>
				</Label.Root>
				<input id='mail' required />
			</>,
		)

		expect(screen.getByText('Optional').dataset.indicator).toBe('optional')
		expect(screen.queryByText('Not needed')).toBeNull()
	})

	it('throws when an indicator has no label', () => {
		expect(() => render(<Label.Indicator when='required' />)).toThrow(/Label.Root/)
	})
})

it('prevents double-click selection on the label but leaves nested inputs alone', () => {
	render(
		<Label.Root asChild>
			<label data-testid='name'>
				Name
				<input />
			</label>
		</Label.Root>,
	)
	const label = screen.getByTestId('name')
	expect(label.dataset.slot).toBe('label')
	expect(fireEvent.mouseDown(label, { detail: 2 })).toBe(false)
	expect(fireEvent.mouseDown(screen.getByRole('textbox'), { detail: 2 })).toBe(true)
})
