import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharacterCount } from './character-count'

const renderCount = (props: React.ComponentProps<typeof CharacterCount.Root> = {}) =>
	render(
		<CharacterCount.Root {...props}>
			<CharacterCount.Frame data-testid='frame' className='custom'>
				<CharacterCount.Count data-testid='count' className='custom' />
				<CharacterCount.Max data-testid='max' className='custom' />
				<CharacterCount.Control>
					<textarea aria-label='Phrase' />
				</CharacterCount.Control>
			</CharacterCount.Frame>
		</CharacterCount.Root>,
	)

describe('CharacterCount', () => {
	it('shows the length of the text and the limit', () => {
		renderCount({ defaultValue: 'moon', max: 140 })

		expect(screen.getByTestId('count').textContent).toBe('4')
		expect(screen.getByTestId('max').textContent).toBe('140')
	})

	it('counts as the user types', () => {
		renderCount({ max: 140 })

		fireEvent.change(screen.getByRole('textbox', { name: 'Phrase' }), { target: { value: 'the moon' } })

		expect(screen.getByTestId('count').textContent).toBe('8')
	})

	it('marks the count when the text passes the limit', () => {
		renderCount({ defaultValue: 'moon', max: 3 })

		expect(screen.getByTestId('count').dataset['over']).toBe('true')
	})

	it('renders no limit when there is none', () => {
		renderCount({ defaultValue: 'moon' })

		expect(screen.queryByTestId('max')).toBeNull()
	})

	it('keeps the caller class on each part', () => {
		renderCount({ max: 140 })

		expect(['frame', 'count', 'max'].map(id => screen.getByTestId(id).classList.contains('custom'))).toEqual([
			true,
			true,
			true,
		])
	})
})
