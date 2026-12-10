import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Toggle } from './toggle'

describe('Toggle', () => {
	it('is a button that flips its pressed state and reports the change', () => {
		const onPressedChange = vi.fn()
		render(<Toggle onPressedChange={onPressedChange}>Bold</Toggle>)
		const button = screen.getByRole('button', { name: 'Bold' })

		expect(button.dataset.slot).toBe('toggle')
		expect(button.getAttribute('type')).toBe('button')
		expect(button.getAttribute('aria-pressed')).toBe('false')
		expect(button.dataset.state).toBe('off')
		fireEvent.click(button)

		expect(button.getAttribute('aria-pressed')).toBe('true')
		expect(button.dataset.state).toBe('on')
		expect(onPressedChange).toHaveBeenCalledWith(true)
	})

	it('starts pressed with defaultPressed', () => {
		render(<Toggle defaultPressed>Bold</Toggle>)

		expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true')
	})

	it('follows the pressed prop when controlled', () => {
		const onPressedChange = vi.fn()
		render(
			<Toggle pressed={false} onPressedChange={onPressedChange}>
				Bold
			</Toggle>,
		)
		const button = screen.getByRole('button')
		fireEvent.click(button)

		expect(onPressedChange).toHaveBeenCalledWith(true)
		expect(button.getAttribute('aria-pressed')).toBe('false')
	})

	it('keeps its state when the click handler prevents the default', () => {
		render(<Toggle onClick={event => event.preventDefault()}>Bold</Toggle>)
		const button = screen.getByRole('button')
		fireEvent.click(button)

		expect(button.getAttribute('aria-pressed')).toBe('false')
	})

	it('does not toggle when disabled', () => {
		const onPressedChange = vi.fn()
		render(
			<Toggle disabled onPressedChange={onPressedChange}>
				Bold
			</Toggle>,
		)
		const button = screen.getByRole('button')
		fireEvent.click(button)

		expect(onPressedChange).not.toHaveBeenCalled()
		expect(button.dataset.disabled).toBe('')
	})
})
