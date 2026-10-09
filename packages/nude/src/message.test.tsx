import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Message } from './message'

describe('Message', () => {
	it('has a named group of suggestions that run onClick and do not submit forms', () => {
		const onClick = vi.fn()
		render(
			<Message.Suggestions aria-label='Suggestions'>
				<Message.Suggestion onClick={onClick}>Is she up to date on vaccines?</Message.Suggestion>
			</Message.Suggestions>,
		)
		const suggestion = screen.getByRole('button', { name: 'Is she up to date on vaccines?' })

		fireEvent.click(suggestion)

		expect(screen.getByRole('group', { name: 'Suggestions' }).dataset.slot).toBe('message-suggestions')
		expect(suggestion.dataset.slot).toBe('message-suggestion')
		expect(suggestion.getAttribute('type')).toBe('button')
		expect(onClick).toHaveBeenCalledTimes(1)
	})

	it('has a sources part inside the bubble', () => {
		render(
			<Message.Root>
				<Message.Bubble data-testid='bubble'>
					The first dose was on 19/07/2025.
					<Message.Sources data-testid='sources'>Vaccination record</Message.Sources>
				</Message.Bubble>
			</Message.Root>,
		)
		const sources = screen.getByTestId('sources')

		expect(sources.dataset.slot).toBe('message-sources')
		expect(screen.getByTestId('bubble').contains(sources)).toBe(true)
	})
})
