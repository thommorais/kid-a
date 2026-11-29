import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SubmitButton } from './submit-button'

describe('SubmitButton', () => {
	it('keeps the status icon and the label in one row', () => {
		render(
			<SubmitButton.Root status='pending'>
				<SubmitButton.Frame>
					<SubmitButton.Status when='pending' data-testid='icon'>
						<svg aria-hidden />
					</SubmitButton.Status>
					<SubmitButton.Label>Saving changes</SubmitButton.Label>
				</SubmitButton.Frame>
			</SubmitButton.Root>,
		)

		const label = document.querySelector('[data-slot=submit-button-label]')
		expect(screen.getByTestId('icon').parentElement).toBe(label?.parentElement)
		expect(label?.parentElement?.className).toContain('flex')
	})
})
