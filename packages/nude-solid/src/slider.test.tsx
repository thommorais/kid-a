import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Slider } from './slider.jsx'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	return within(host)
}

it('submits sorted values and moves focus with a thumb that crosses its neighbor', () => {
	const change = vi.fn()
	const commit = vi.fn()
	const ui = mount(() => (
		<form aria-label='Filters'>
			<Slider.Root name='price' defaultValue={[10, 30]} max={50} step={5} onValueChange={change} onValueCommit={commit}>
				<Slider.Track>
					<Slider.Range data-testid='range' />
				</Slider.Track>
				<Slider.Thumb aria-label='Minimum' />
				<Slider.Thumb aria-label='Maximum' />
			</Slider.Root>
		</form>
	))
	const lower = ui.getByRole('slider', { name: 'Minimum' })
	const upper = ui.getByRole('slider', { name: 'Maximum' })
	lower.focus()
	fireEvent.keyDown(lower, { key: 'End' })
	flush()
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
	const ui = mount(() => (
		<Slider.Root
			defaultValue={[10, 20]}
			step={5}
			minStepsBetweenThumbs={2}
			onValueChange={change}
			onValueCommit={commit}
		>
			<Slider.Thumb aria-label='Lower' />
			<Slider.Thumb aria-label='Upper' />
		</Slider.Root>
	))
	const lower = ui.getByRole('slider', { name: 'Lower' })
	fireEvent.keyDown(lower, { key: 'ArrowRight' })
	flush()
	expect(lower.getAttribute('aria-valuenow')).toBe('10')
	expect(change).not.toHaveBeenCalled()
	expect(commit).not.toHaveBeenCalled()
})

it('keeps the controlled value until the parent accepts a keyboard change', () => {
	const [value, setValue] = createSignal([30])
	const change = vi.fn()
	const ui = mount(() => (
		<Slider.Root dir='rtl' step={5} value={value()} onValueChange={change}>
			<Slider.Thumb />
		</Slider.Root>
	))
	const thumb = ui.getByRole('slider')
	fireEvent.keyDown(thumb, { key: 'ArrowRight' })
	flush()
	expect(change).toHaveBeenCalledExactlyOnceWith([25])
	expect(thumb.getAttribute('aria-valuenow')).toBe('30')
	setValue([25])
	flush()
	expect(thumb.getAttribute('aria-valuenow')).toBe('25')
})

it('drags the nearest thumb on a vertical track and commits only on release', () => {
	const commit = vi.fn()
	const ui = mount(() => (
		<Slider.Root orientation='vertical' defaultValue={[10, 70]} step={5} onValueCommit={commit} data-testid='track'>
			<Slider.Thumb aria-label='Lower' />
			<Slider.Thumb aria-label='Upper' />
		</Slider.Root>
	))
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
	flush()
	const upper = ui.getByRole('slider', { name: 'Upper' })
	expect(document.activeElement).toBe(upper)
	expect(upper.getAttribute('aria-valuenow')).toBe('80')
	fireEvent.pointerMove(track, { pointerId: 7, clientY: 30 })
	flush()
	expect(upper.getAttribute('aria-valuenow')).toBe('90')
	expect(commit).not.toHaveBeenCalled()
	fireEvent.pointerUp(track, { pointerId: 7 })
	expect(commit).toHaveBeenCalledExactlyOnceWith([10, 90])
	expect(captured).toBeUndefined()
})
