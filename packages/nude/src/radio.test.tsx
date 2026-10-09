import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Radio } from './radio'

const renderGroup = (onValueChange?: (value: string) => void) =>
	render(
		<Radio.Group defaultValue='a' onValueChange={onValueChange} aria-label='Choice'>
			<Radio.Item value='a' aria-label='A' />
			<Radio.Item value='b' aria-label='B' />
			<Radio.Item value='c' aria-label='C' disabled />
		</Radio.Group>,
	)

describe('Radio', () => {
	it('checks the default item', () => {
		renderGroup()

		expect(screen.getByRole('radio', { name: 'A' }).getAttribute('aria-checked')).toBe('true')
		expect(screen.getByRole('radio', { name: 'B' }).getAttribute('aria-checked')).toBe('false')
	})

	it('moves the selection and reports it', () => {
		const onValueChange = vi.fn()
		renderGroup(onValueChange)

		fireEvent.click(screen.getByRole('radio', { name: 'B' }))

		expect(screen.getByRole('radio', { name: 'B' }).getAttribute('aria-checked')).toBe('true')
		expect(screen.getByRole('radio', { name: 'A' }).getAttribute('aria-checked')).toBe('false')
		expect(onValueChange).toHaveBeenCalledWith('b')
	})

	it('ignores disabled items', () => {
		const onValueChange = vi.fn()
		renderGroup(onValueChange)

		fireEvent.click(screen.getByRole('radio', { name: 'C' }))

		expect(onValueChange).not.toHaveBeenCalled()
	})

	it('has a card item that holds its own content and checks on click', () => {
		const onValueChange = vi.fn()
		render(
			<Radio.Group defaultValue='step' onValueChange={onValueChange} aria-label='First time'>
				<Radio.Card value='step'>First step</Radio.Card>
				<Radio.Card value='word'>First word</Radio.Card>
			</Radio.Group>,
		)
		const word = screen.getByRole('radio', { name: 'First word' })

		fireEvent.click(word)

		expect(word.dataset.slot).toBe('radio-card')
		expect(word.getAttribute('aria-checked')).toBe('true')
		expect(screen.getByRole('radio', { name: 'First step' }).getAttribute('aria-checked')).toBe('false')
		expect(onValueChange).toHaveBeenCalledWith('word')
	})

	it('mounts the card indicator only on the checked card', () => {
		render(
			<Radio.Group defaultValue='step' aria-label='First time'>
				<Radio.Card value='step'>
					<Radio.CardIndicator data-testid='step-indicator' />
				</Radio.Card>
				<Radio.Card value='word'>
					<Radio.CardIndicator data-testid='word-indicator' />
				</Radio.Card>
			</Radio.Group>,
		)

		expect(screen.getByTestId('step-indicator').dataset.slot).toBe('radio-card-indicator')
		expect(screen.queryByTestId('word-indicator')).toBeNull()
	})

	it('keeps a force-mounted card indicator and reports its state', () => {
		render(
			<Radio.Group defaultValue='step' aria-label='First time'>
				<Radio.Card value='word'>
					<Radio.CardIndicator forceMount data-testid='word-indicator' />
				</Radio.Card>
			</Radio.Group>,
		)

		expect(screen.getByTestId('word-indicator').dataset.state).toBe('unchecked')
	})
})
