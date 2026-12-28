import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Donut } from './donut'

const donut = (value: number, max?: number) =>
	render(
		<Donut.Root value={value} max={max} aria-label='Vaccine coverage'>
			<Donut.Ring thickness={10} data-testid='ring'>
				<Donut.Track data-testid='track' />
				<Donut.Indicator data-testid='indicator' />
			</Donut.Ring>
			<Donut.Center>92%</Donut.Center>
		</Donut.Root>,
	)

describe('Donut', () => {
	it('is a progressbar that draws the value as a share of the ring', () => {
		donut(92)

		expect(screen.getByRole('progressbar', { name: 'Vaccine coverage' }).getAttribute('aria-valuenow')).toBe('92')
		expect(screen.getByTestId('indicator').getAttribute('stroke-dasharray')).toBe('92 100')
		expect(screen.getByTestId('indicator').getAttribute('pathLength')).toBe('100')
		expect(screen.getByText('92%').dataset.slot).toBe('donut-center')
	})

	it('uses max for the share and clamps out of range values', () => {
		donut(30, 20)

		expect(screen.getByTestId('indicator').getAttribute('stroke-dasharray')).toBe('100 100')
	})

	it('sizes both circles from the ring thickness and hides the drawing', () => {
		donut(50)

		expect(screen.getByTestId('ring').getAttribute('aria-hidden')).toBe('true')
		expect(screen.getByTestId('ring').getAttribute('viewBox')).toBe('0 0 100 100')
		expect(
			['track', 'indicator'].map(id => [
				screen.getByTestId(id).getAttribute('r'),
				screen.getByTestId(id).getAttribute('stroke-width'),
			]),
		).toEqual([
			['45', '10'],
			['45', '10'],
		])
	})

	it('rejects an indicator outside a ring', () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => render(<Donut.Indicator />)).toThrow('Donut.Root')

		spy.mockRestore()
	})
})

it('labels the clamped value and preserves the donut slot', () => {
	render(<Donut.Root value={-1} max={5} getValueLabel={value => `${value} items`} />)
	const bar = screen.getByRole('progressbar')
	expect(bar.dataset.slot).toBe('donut')
	expect(bar.dataset.state).toBe('loading')
	expect(bar.getAttribute('aria-valuetext')).toBe('0 items')
})
