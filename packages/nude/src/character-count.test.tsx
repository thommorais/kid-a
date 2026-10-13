import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CharacterCount } from './character-count'

const renderCount = (props: React.ComponentProps<typeof CharacterCount.Root> = {}) =>
	render(
		<CharacterCount.Root {...props}>
			<CharacterCount.Frame data-testid='frame'>
				<CharacterCount.Control>
					<textarea aria-label='Phrase' />
				</CharacterCount.Control>
				<CharacterCount.Count data-testid='count' />
				<CharacterCount.Max data-testid='max' />
			</CharacterCount.Frame>
		</CharacterCount.Root>,
	)

const phrase = () => screen.getByRole('textbox', { name: 'Phrase' }) as HTMLTextAreaElement

describe('CharacterCount', () => {
	it('shows the length of the default value and the limit', () => {
		renderCount({ defaultValue: 'moon', max: 140 })

		expect(phrase().value).toBe('moon')
		expect(screen.getByTestId('count').textContent).toBe('4')
		expect(screen.getByTestId('max').textContent).toBe('140')
	})

	it('counts as the user types and reports the text', () => {
		const onValueChange = vi.fn()
		renderCount({ max: 140, onValueChange })

		fireEvent.change(phrase(), { target: { value: 'the moon' } })

		expect(screen.getByTestId('count').textContent).toBe('8')
		expect(onValueChange).toHaveBeenCalledWith('the moon')
	})

	it('follows a controlled value', () => {
		renderCount({ value: 'fixed', max: 140 })

		fireEvent.change(phrase(), { target: { value: 'changed' } })

		expect(phrase().value).toBe('fixed')
		expect(screen.getByTestId('count').textContent).toBe('5')
	})

	it('marks the frame and the count when the text passes the limit', () => {
		renderCount({ defaultValue: 'moon', max: 3 })

		expect(screen.getByTestId('frame').dataset.over).toBe('true')
		expect(screen.getByTestId('count').dataset.over).toBe('true')
	})

	it('leaves them unmarked at the limit', () => {
		renderCount({ defaultValue: 'moon', max: 4 })

		expect(screen.getByTestId('frame').dataset.over).toBeUndefined()
		expect(screen.getByTestId('count').dataset.over).toBeUndefined()
	})

	it('renders no limit when none is set', () => {
		renderCount({ defaultValue: 'moon' })

		expect(screen.queryByTestId('max')).toBeNull()
		expect(screen.getByTestId('frame').dataset.over).toBeUndefined()
	})

	it('keeps the handler of the control it wraps', () => {
		const onChange = vi.fn()
		render(
			<CharacterCount.Root>
				<CharacterCount.Control>
					<textarea aria-label='Phrase' onChange={onChange} />
				</CharacterCount.Control>
			</CharacterCount.Root>,
		)

		fireEvent.change(phrase(), { target: { value: 'a' } })

		expect(onChange).toHaveBeenCalledTimes(1)
	})

	it('takes its state from a provider', () => {
		const change = vi.fn()
		render(
			<CharacterCount.Provider state={{ value: 'stored' }} actions={{ change }} meta={{ max: 10 }}>
				<CharacterCount.Control>
					<textarea aria-label='Phrase' />
				</CharacterCount.Control>
				<CharacterCount.Count data-testid='count' />
			</CharacterCount.Provider>,
		)

		fireEvent.change(phrase(), { target: { value: 'stored!' } })

		expect(screen.getByTestId('count').textContent).toBe('6')
		expect(change).toHaveBeenCalledWith('stored!')
	})
})
