import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import { Chart } from './chart.jsx'
import { ComboboxDropdown } from './combobox-dropdown.jsx'
import { Form } from './form.jsx'
import { SubmitButton, type SubmitStatus } from './submit-button.jsx'

let disposers: (() => void)[] = []
const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	disposers.push(() => {
		dispose()
		host.remove()
	})
	flush()
	return within(host)
}
afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
})

it('preserves submit state, refs, and reactive variants through the Bloom wrapper', () => {
	const clicked = vi.fn()
	let update: (value: SubmitStatus) => void = () => undefined
	let element: HTMLButtonElement | undefined
	const ui = mount(() => {
		const [status, setStatus] = createSignal<SubmitStatus>('pending')
		update = setStatus
		return (
			<SubmitButton.Root status={status()}>
				<SubmitButton.Frame
					ref={value => {
						element = value
					}}
					tone={status() === 'complete' ? 'outline' : 'neutral'}
					size='lg'
					onClick={clicked}
				>
					<SubmitButton.Status when='pending'>Saving</SubmitButton.Status>
					<SubmitButton.Status when='complete'>Saved</SubmitButton.Status>
				</SubmitButton.Frame>
			</SubmitButton.Root>
		)
	})
	fireEvent.click(ui.getByRole('button'))
	expect(clicked).not.toHaveBeenCalled()
	update('complete')
	flush()
	const button = ui.getByRole('button', { name: 'Saved' })
	expect(button).toBe(element)
	expect(button.hasAttribute('tone')).toBe(false)
	expect(button.hasAttribute('size')).toBe(false)
	fireEvent.click(button)
	expect(clicked).toHaveBeenCalledOnce()
})

it('retains accessible validation and managed input values in styled forms', () => {
	const submit = vi.fn()
	const ui = mount(() => (
		<Form.Root
			defaultValues={{ email: '' }}
			validate={values => (values.email ? {} : { email: 'Enter your email' })}
			onSubmit={submit}
		>
			<Form.Frame aria-label='Contact'>
				<Form.Field name='email'>
					<Form.Item>
						<Form.Label>Email</Form.Label>
						<Form.Control />
						<Form.Error />
					</Form.Item>
				</Form.Field>
			</Form.Frame>
		</Form.Root>
	))
	fireEvent.submit(ui.getByRole('form'))
	flush()
	const input = ui.getByLabelText('Email')
	expect(input.getAttribute('aria-describedby')).toBe(ui.getByRole('alert').id)
	fireEvent.input(input, { target: { value: 'hello@example.com' } })
	flush()
	expect(ui.queryByRole('alert')).toBeNull()
})

it('uses styled tooltip parts and consumer replacements without losing chart context', () => {
	const ui = mount(() => (
		<Chart.Provider
			state={{ config: { revenue: { label: 'Revenue' } }, active: true, payload: [{ dataKey: 'revenue', value: 180 }] }}
			actions={{ activate: vi.fn(), clear: vi.fn() }}
			meta={{}}
		>
			<Chart.Tooltip>
				<Chart.TooltipContent
					valueFormatter={value => `$${value}`}
					components={{ Label: props => <strong {...props} /> }}
				/>
			</Chart.Tooltip>
		</Chart.Provider>
	))
	expect(ui.getByText('Revenue').tagName).toBe('STRONG')
	expect(ui.getByRole('status').textContent).toBe('Revenue$180')
})

it.each([
	['bottom', 100],
	['top', window.innerHeight - 20],
])('scales the dropdown from the trigger edge when it opens on the %s', (side, triggerTop) => {
	const ui = mount(() => (
		<ComboboxDropdown.Root>
			<ComboboxDropdown.Trigger>Category</ComboboxDropdown.Trigger>
			<ComboboxDropdown.Content data-testid='content' />
		</ComboboxDropdown.Root>
	))
	const trigger = ui.getByRole('button', { name: 'Category' })
	trigger.getBoundingClientRect = () => new DOMRect(16, triggerTop, 200, 36)
	const content = ui.getByTestId('content')
	content.getBoundingClientRect = () => new DOMRect(0, 0, 224, 240)
	// happy-dom has no Popover API.
	content.showPopover = () => undefined
	content.hidePopover = () => undefined
	fireEvent.click(trigger)
	flush()
	expect(content.dataset.side).toBe(side)
	expect(content.classList).toContain(side === 'top' ? 'data-[side=top]:origin-bottom-left' : 'origin-top-left')
})
