import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Progress } from './progress'

describe('Progress', () => {
	it('exposes the value and moves the indicator by the percentage', () => {
		render(
			<Progress.Root value={25} aria-label='Upload'>
				<Progress.Indicator data-testid='bar' />
			</Progress.Root>,
		)

		expect(screen.getByRole('progressbar', { name: 'Upload' }).getAttribute('aria-valuenow')).toBe('25')
		expect(screen.getByTestId('bar').style.transform).toBe('translateX(-75%)')
	})

	it('uses max to compute the percentage and clamps out of range values', () => {
		render(
			<Progress.Root value={150} max={100} aria-label='Over'>
				<Progress.Indicator data-testid='bar' />
			</Progress.Root>,
		)

		expect(screen.getByTestId('bar').style.transform).toBe('translateX(-0%)')
	})

	it('rejects an indicator outside a root', () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => render(<Progress.Indicator />)).toThrow('Progress.Root')

		spy.mockRestore()
	})
})

it('shares the value and completion state with a slotted indicator', () => {
	render(
		<Progress.Root value={4} max={4} getValueLabel={(value, max) => `${value} of ${max}`}>
			<Progress.Indicator asChild>
				<span data-testid='meter' />
			</Progress.Indicator>
		</Progress.Root>,
	)
	const bar = screen.getByRole('progressbar')
	expect(bar.getAttribute('aria-valuetext')).toBe('4 of 4')
	for (const node of [bar, screen.getByTestId('meter')]) {
		expect(node.dataset.state).toBe('complete')
		expect(node.dataset.value).toBe('4')
		expect(node.dataset.max).toBe('4')
	}
})

it('uses the clamped value for both the bar and accessible label', () => {
	render(<Progress.Root value={150} max={100} />)
	const bar = screen.getByRole('progressbar')
	expect(bar.getAttribute('aria-valuenow')).toBe('100')
	expect(bar.getAttribute('aria-valuetext')).toBe('100%')
})
