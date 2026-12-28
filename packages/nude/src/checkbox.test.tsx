import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from './checkbox'

const renderCheckbox = (props: React.ComponentProps<typeof Checkbox.Root> = {}) =>
	render(
		<Checkbox.Root aria-label='Accept' {...props}>
			<Checkbox.Indicator />
		</Checkbox.Root>,
	)

describe('Checkbox', () => {
	it('toggles on click and reports the change', () => {
		const onCheckedChange = vi.fn()
		renderCheckbox({ onCheckedChange })
		const control = screen.getByRole('checkbox', { name: 'Accept' })

		expect(control.getAttribute('aria-checked')).toBe('false')
		fireEvent.click(control)

		expect(control.getAttribute('aria-checked')).toBe('true')
		expect(onCheckedChange).toHaveBeenCalledWith(true)
		fireEvent.click(control)
		expect(onCheckedChange).toHaveBeenLastCalledWith(false)
	})

	it('exposes the indeterminate state, also when uncontrolled', () => {
		renderCheckbox({ defaultChecked: 'indeterminate' })

		expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('mixed')
	})

	it('does not toggle when disabled', () => {
		const onCheckedChange = vi.fn()
		renderCheckbox({ disabled: true, onCheckedChange })

		fireEvent.click(screen.getByRole('checkbox'))

		expect(onCheckedChange).not.toHaveBeenCalled()
	})
})

it('submits only checked values and restores the mixed state on form reset', () => {
	const change = vi.fn()
	render(
		<form aria-label='Choices' onChange={change}>
			<Checkbox.Root name='pick' value='all' required defaultChecked='indeterminate'>
				<Checkbox.Indicator data-testid='mark' />
			</Checkbox.Root>
		</form>,
	)
	const form = screen.getByRole<HTMLFormElement>('form')
	const control = screen.getByRole('checkbox')
	const input = form.querySelector('input')!
	expect(input.indeterminate).toBe(true)
	expect(input.required).toBe(true)
	expect(new FormData(form).has('pick')).toBe(false)
	expect(screen.getByTestId('mark').dataset.state).toBe('indeterminate')
	expect(fireEvent.keyDown(control, { key: 'Enter' })).toBe(false)
	fireEvent.click(control)
	expect(new FormData(form).get('pick')).toBe('all')
	expect(change).toHaveBeenCalledOnce()
	act(() => form.reset())
	expect(control.getAttribute('aria-checked')).toBe('mixed')
	expect(input.indeterminate).toBe(true)
	expect(new FormData(form).has('pick')).toBe(false)
})

it('keeps a forced indicator mounted and respects a cancelled child click', () => {
	const change = vi.fn()
	render(
		<Checkbox.Root asChild onCheckedChange={change}>
			<button onClick={event => event.preventDefault()}>
				<Checkbox.Indicator forceMount data-testid='mark' />
			</button>
		</Checkbox.Root>,
	)
	fireEvent.click(screen.getByRole('checkbox'))
	expect(change).not.toHaveBeenCalled()
	expect(screen.getByTestId('mark').dataset.state).toBe('unchecked')
})
