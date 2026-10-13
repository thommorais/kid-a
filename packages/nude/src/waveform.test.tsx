import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Waveform } from './waveform'

const wave = (peaks: number[], props: { progress?: number; max?: number } = {}) =>
	render(
		<Waveform.Root peaks={peaks} aria-label='Recording' {...props}>
			{peaks.map((_, index) => (
				<Waveform.Bar key={index} index={index} data-testid={`bar-${index}`} />
			))}
		</Waveform.Root>,
	)

const heights = (count: number) =>
	Array.from({ length: count }, (_, index) => screen.getByTestId(`bar-${index}`).style.blockSize)

const played = (count: number) =>
	Array.from({ length: count }, (_, index) => screen.getByTestId(`bar-${index}`).dataset.played)

describe('Waveform', () => {
	it('is an image whose bars scale to the loudest peak', () => {
		wave([0.2, 0.4, 0.1, 0])

		expect(screen.getByRole('img', { name: 'Recording' })).toBeDefined()
		expect(heights(4)).toEqual(['50%', '100%', '25%', '0%'])
	})

	it('scales to max when given one, clamping louder peaks', () => {
		wave([0.5, 2], { max: 1 })

		expect(heights(2)).toEqual(['50%', '100%'])
	})

	it('marks the bars before the progress point as played', () => {
		wave([1, 1, 1, 1], { progress: 0.5 })

		expect(played(4)).toEqual(['true', 'true', undefined, undefined])
	})

	it('marks nothing as played without progress and draws silence as flat', () => {
		wave([0, 0])

		expect(played(2)).toEqual([undefined, undefined])
		expect(heights(2)).toEqual(['0%', '0%'])
	})

	it('rejects a bar outside a root', () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => render(<Waveform.Bar index={0} />)).toThrow('Waveform.Root')

		spy.mockRestore()
	})
})
