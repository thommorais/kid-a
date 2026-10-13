import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { BarChart } from './bar-chart'

describe('BarChart', () => {
	it('is a list whose bars grow with their share of max', () => {
		render(
			<BarChart.Root max={20} aria-label='Weight'>
				<BarChart.Item value={5}>
					<BarChart.Bar data-testid='may' />
					<BarChart.Label>May</BarChart.Label>
				</BarChart.Item>
				<BarChart.Item value={20}>
					<BarChart.Bar data-testid='march' />
					<BarChart.Label>March</BarChart.Label>
				</BarChart.Item>
			</BarChart.Root>,
		)

		expect(screen.getByRole('list', { name: 'Weight' })).toBeDefined()
		expect(screen.getAllByRole('listitem')).toHaveLength(2)
		expect(screen.getByTestId('may').style.blockSize).toBe('25%')
		expect(screen.getByTestId('march').style.blockSize).toBe('100%')
		expect(screen.getByTestId('may').getAttribute('aria-hidden')).toBe('true')
	})

	it('clamps values outside the range and survives a max of zero', () => {
		render(
			<>
				<BarChart.Root max={10}>
					<BarChart.Item value={25}>
						<BarChart.Bar data-testid='over' />
					</BarChart.Item>
					<BarChart.Item value={-3}>
						<BarChart.Bar data-testid='under' />
					</BarChart.Item>
				</BarChart.Root>
				<BarChart.Root max={0}>
					<BarChart.Item value={4}>
						<BarChart.Bar data-testid='empty' />
					</BarChart.Item>
				</BarChart.Root>
			</>,
		)

		expect(screen.getByTestId('over').style.blockSize).toBe('100%')
		expect(screen.getByTestId('under').style.blockSize).toBe('0%')
		expect(screen.getByTestId('empty').style.blockSize).toBe('0%')
	})

	it('lets an item carry a visible value label and an axis label', () => {
		render(
			<BarChart.Root max={20}>
				<BarChart.Item value={12.4}>
					<BarChart.Value>12,4 kg</BarChart.Value>
					<BarChart.Bar />
					<BarChart.Label>March</BarChart.Label>
				</BarChart.Item>
			</BarChart.Root>,
		)

		expect(screen.getByText('12,4 kg').dataset.slot).toBe('bar-chart-value')
		expect(screen.getByText('March').dataset.slot).toBe('bar-chart-label')
	})

	it('rejects a bar outside an item', () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => render(<BarChart.Bar />)).toThrow('BarChart.Item')

		spy.mockRestore()
	})
})
