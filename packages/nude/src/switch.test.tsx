import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from './switch'

const renderSwitch = (props: React.ComponentProps<typeof Switch.Root> = {}) =>
	render(
		<Switch.Root aria-label='Alerts' {...props}>
			<Switch.Thumb />
		</Switch.Root>,
	)

describe('Switch', () => {
	it('toggles on click and reports the change', () => {
		const onCheckedChange = vi.fn()
		renderSwitch({ onCheckedChange })
		const control = screen.getByRole('switch', { name: 'Alerts' })

		expect(control.getAttribute('aria-checked')).toBe('false')
		fireEvent.click(control)

		expect(control.getAttribute('aria-checked')).toBe('true')
		expect(onCheckedChange).toHaveBeenCalledWith(true)
	})

	it('respects defaultChecked', () => {
		renderSwitch({ defaultChecked: true })

		expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('true')
	})

	it('does not toggle when disabled', () => {
		const onCheckedChange = vi.fn()
		renderSwitch({ disabled: true, onCheckedChange })

		fireEvent.click(screen.getByRole('switch'))

		expect(onCheckedChange).not.toHaveBeenCalled()
	})
})

it('resets the thumb and form value together', () => {
	render(
		<form aria-label='Preferences'>
			<Switch.Root defaultChecked name='alerts'>
				<Switch.Thumb data-testid='thumb' />
			</Switch.Root>
			<Switch.Root defaultChecked disabled name='ignored' />
		</form>,
	)
	const form = screen.getByRole<HTMLFormElement>('form')
	expect(new FormData(form).get('alerts')).toBe('on')
	expect(new FormData(form).has('ignored')).toBe(false)
	fireEvent.click(screen.getAllByRole('switch')[0]!)
	expect(new FormData(form).has('alerts')).toBe(false)
	act(() => form.reset())
	expect(screen.getByTestId('thumb').dataset.state).toBe('checked')
	expect(new FormData(form).get('alerts')).toBe('on')
})

it('leaves a controlled switch unchanged until its owner updates it', () => {
	const change = vi.fn()
	renderSwitch({ checked: false, onCheckedChange: change })
	const control = screen.getByRole('switch')
	fireEvent.click(control)
	expect(change).toHaveBeenCalledExactlyOnceWith(true)
	expect(control.dataset.state).toBe('unchecked')
})

it('avoids an extra input outside a form and honors an explicit form owner', () => {
	const view = (form?: string) => (
		<>
			<form id='settings' aria-label='Settings' />
			<Switch.Root form={form} name='theme' value='dark' />
		</>
	)
	const { container, rerender } = render(view())
	expect(container.querySelector('input')).toBeNull()
	rerender(view('settings'))
	fireEvent.click(screen.getByRole('switch'))
	const form = screen.getByRole<HTMLFormElement>('form')
	expect(new FormData(form).get('theme')).toBe('dark')
	act(() => form.reset())
	expect(screen.getByRole('switch').dataset.state).toBe('unchecked')
})
