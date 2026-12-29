import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Slider } from './slider'

const renderSlider = (props: React.ComponentProps<typeof Slider.Root> = {}, thumbs = ['Budget']) =>
	render(
		<Slider.Root defaultValue={[30]} {...props}>
			<Slider.Track>
				<Slider.Range />
			</Slider.Track>
			{thumbs.map(label => (
				<Slider.Thumb key={label} aria-label={label} />
			))}
		</Slider.Root>,
	)

describe('Slider', () => {
	it('shows the default value on the thumb', () => {
		renderSlider()

		expect(screen.getByRole('slider', { name: 'Budget' }).getAttribute('aria-valuenow')).toBe('30')
	})

	it('moves with the arrow keys and reports the change', () => {
		const onValueChange = vi.fn()
		renderSlider({ onValueChange })
		const thumb = screen.getByRole('slider')

		fireEvent.keyDown(thumb, { key: 'ArrowRight' })

		expect(thumb.getAttribute('aria-valuenow')).toBe('31')
		expect(onValueChange).toHaveBeenCalledWith([31])
	})

	it('supports a range with one thumb per value', () => {
		renderSlider({ defaultValue: [20, 80] }, ['Min', 'Max'])

		expect(screen.getAllByRole('slider').map(thumb => thumb.getAttribute('aria-valuenow'))).toEqual(['20', '80'])
	})

	it('ignores keys when disabled', () => {
		renderSlider({ disabled: true })
		const thumb = screen.getByRole('slider')

		fireEvent.keyDown(thumb, { key: 'ArrowRight' })

		expect(thumb.getAttribute('aria-valuenow')).toBe('30')
	})
})

it('submits sorted values and moves focus with a thumb that crosses its neighbor', () => {
	const change = vi.fn()
	const commit = vi.fn()
	const ui = render(
		<form aria-label='Filters'>
			<Slider.Root name='price' defaultValue={[10, 30]} max={50} step={5} onValueChange={change} onValueCommit={commit}>
				<Slider.Track>
					<Slider.Range data-testid='range' />
				</Slider.Track>
				<Slider.Thumb aria-label='Minimum' />
				<Slider.Thumb aria-label='Maximum' />
			</Slider.Root>
		</form>,
	)
	const lower = ui.getByRole('slider', { name: 'Minimum' })
	const upper = ui.getByRole('slider', { name: 'Maximum' })
	lower.focus()
	fireEvent.keyDown(lower, { key: 'End' })
	expect(change).toHaveBeenCalledExactlyOnceWith([30, 50])
	expect(commit).toHaveBeenCalledExactlyOnceWith([30, 50])
	expect(lower.getAttribute('aria-valuenow')).toBe('30')
	expect(upper.getAttribute('aria-valuenow')).toBe('50')
	expect(document.activeElement).toBe(upper)
	expect(ui.getByTestId('range').style.left).toBe('60%')
	expect(new FormData(ui.getByRole('form') as HTMLFormElement).getAll('price[]')).toEqual(['30', '50'])
})

it('ignores keys that would violate the minimum gap between thumbs', () => {
	const change = vi.fn()
	const commit = vi.fn()
	const ui = render(
		<Slider.Root
			defaultValue={[10, 20]}
			step={5}
			minStepsBetweenThumbs={2}
			onValueChange={change}
			onValueCommit={commit}
		>
			<Slider.Thumb aria-label='Lower' />
			<Slider.Thumb aria-label='Upper' />
		</Slider.Root>,
	)
	const lower = ui.getByRole('slider', { name: 'Lower' })
	fireEvent.keyDown(lower, { key: 'ArrowRight' })
	expect(lower.getAttribute('aria-valuenow')).toBe('10')
	expect(change).not.toHaveBeenCalled()
	expect(commit).not.toHaveBeenCalled()
})

it('keeps the controlled value until the parent accepts a keyboard change', () => {
	const change = vi.fn()
	const { rerender } = render(
		<Slider.Root dir='rtl' step={5} value={[30]} onValueChange={change}>
			<Slider.Thumb />
		</Slider.Root>,
	)
	const thumb = screen.getByRole('slider')
	fireEvent.keyDown(thumb, { key: 'ArrowRight' })
	expect(change).toHaveBeenCalledExactlyOnceWith([25])
	expect(thumb.getAttribute('aria-valuenow')).toBe('30')
	rerender(
		<Slider.Root dir='rtl' step={5} value={[25]} onValueChange={change}>
			<Slider.Thumb />
		</Slider.Root>,
	)
	expect(thumb.getAttribute('aria-valuenow')).toBe('25')
})

it('drags the nearest thumb on a vertical track and commits only on release', () => {
	const commit = vi.fn()
	const ui = render(
		<Slider.Root orientation='vertical' defaultValue={[10, 70]} step={5} onValueCommit={commit} data-testid='track'>
			<Slider.Thumb aria-label='Lower' />
			<Slider.Thumb aria-label='Upper' />
		</Slider.Root>,
	)
	const track = ui.getByTestId('track')
	track.getBoundingClientRect = () => new DOMRect(0, 20, 10, 100)
	let captured: number | undefined
	track.setPointerCapture = id => {
		captured = id
	}
	track.hasPointerCapture = id => captured === id
	track.releasePointerCapture = () => {
		captured = undefined
	}
	fireEvent.pointerDown(track, { pointerId: 7, button: 0, clientY: 40 })
	const upper = ui.getByRole('slider', { name: 'Upper' })
	expect(document.activeElement).toBe(upper)
	expect(upper.getAttribute('aria-valuenow')).toBe('80')
	fireEvent.pointerMove(track, { pointerId: 7, clientY: 30 })
	expect(upper.getAttribute('aria-valuenow')).toBe('90')
	expect(commit).not.toHaveBeenCalled()
	fireEvent.pointerUp(track, { pointerId: 7 })
	expect(commit).toHaveBeenCalledExactlyOnceWith([10, 90])
	expect(captured).toBeUndefined()
})

it('resets the displayed and submitted value and ignores cancelled input', () => {
	render(
		<form aria-label='Budget'>
			<Slider.Root name='cost' defaultValue={[0.2]} step={0.1}>
				<Slider.Thumb
					asChild
					onKeyDown={event => {
						if (event.key === 'End') event.preventDefault()
					}}
				>
					<span />
				</Slider.Thumb>
			</Slider.Root>
		</form>,
	)
	const thumb = screen.getByRole('slider')
	const form = screen.getByRole<HTMLFormElement>('form')
	fireEvent.keyDown(thumb, { key: 'End' })
	fireEvent.keyDown(thumb, { key: 'ArrowUp' })
	expect(new FormData(form).get('cost')).toBe('0.3')
	act(() => form.reset())
	expect(thumb.getAttribute('aria-valuenow')).toBe('0.2')
	expect(new FormData(form).get('cost')).toBe('0.2')
})
