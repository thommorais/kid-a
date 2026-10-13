import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Message } from './message'

describe('Message.Suggestions', () => {
	it('is a named group of buttons that do not submit a form', () => {
		render(
			<Message.Suggestions aria-label='Suggested questions'>
				<Message.Suggestion>Is she up to date?</Message.Suggestion>
				<Message.Suggestion>What changed?</Message.Suggestion>
			</Message.Suggestions>,
		)

		const buttons = screen.getByRole('group', { name: 'Suggested questions' }).querySelectorAll('button')

		expect(Array.from(buttons, button => [button.textContent, button.type])).toEqual([
			['Is she up to date?', 'button'],
			['What changed?', 'button'],
		])
	})

	it('reports a press on a suggestion', () => {
		const onClick = vi.fn()
		render(<Message.Suggestion onClick={onClick}>What changed?</Message.Suggestion>)

		fireEvent.click(screen.getByRole('button', { name: 'What changed?' }))

		expect(onClick).toHaveBeenCalledTimes(1)
	})

	it('keeps the caller class on the suggestion', () => {
		render(<Message.Suggestion className='custom'>What changed?</Message.Suggestion>)

		expect(screen.getByRole('button', { name: 'What changed?' }).classList.contains('custom')).toBe(true)
	})
})

describe('Message.Sources', () => {
	it('holds the sources inside the bubble', () => {
		render(
			<Message.Root>
				<Message.Bubble>
					The first dose was in July.
					<Message.Sources className='custom'>
						<a href='#source'>Vaccination record</a>
					</Message.Sources>
				</Message.Bubble>
			</Message.Root>,
		)

		const sources = screen.getByRole('link', { name: 'Vaccination record' }).parentElement

		expect(sources?.dataset['slot']).toBe('message-sources')
		expect(sources?.classList.contains('custom')).toBe(true)
		expect(sources?.closest('[data-slot="message-bubble"]')).toBeTruthy()
	})
})
