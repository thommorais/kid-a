import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Chart } from './chart.jsx'
import { ChatDemoRail } from './chat-demo-rail.jsx'
import { ComboboxDropdown } from './combobox-dropdown.jsx'
import { Form, createForm } from './form.jsx'
import { SubmitButton, type SubmitStatus } from './submit-button.jsx'
import { domainFor, pieArc, scaleY } from './lib/chart-layout.js'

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

describe('Midday form and submission', () => {
	it('validates fields, connects errors, edits values, submits, and resets', async () => {
		const submit = vi.fn()
		const ui = mount(() => (
			<Form.Root
				defaultValues={{ email: '' }}
				validate={values => (values.email.includes('@') ? {} : { email: 'Enter your email' })}
				onSubmit={submit}
			>
				<Form.Frame aria-label='Settings'>
					<Form.Field name='email' descriptionId='email-help'>
						<Form.Item>
							<Form.Label>Email</Form.Label>
							<Form.Control />
							<Form.Description>Work email</Form.Description>
							<Form.Error />
						</Form.Item>
					</Form.Field>
				</Form.Frame>
			</Form.Root>
		))
		const form = ui.getByRole('form')
		fireEvent.submit(form)
		flush()
		expect(submit).not.toHaveBeenCalled()
		expect(ui.getByRole('alert').textContent).toBe('Enter your email')
		const input = ui.getByLabelText('Email') as HTMLInputElement
		expect(input.getAttribute('aria-describedby')).toBe(`email-help ${ui.getByRole('alert').id}`)
		fireEvent.input(input, { target: { value: 'hello@example.com' } })
		flush()
		expect(ui.queryByRole('alert')).toBeNull()
		fireEvent.submit(form)
		await Promise.resolve()
		flush()
		expect(submit).toHaveBeenCalledWith({ email: 'hello@example.com' })
		fireEvent.reset(form)
		flush()
		expect(input.value).toBe('')
	})

	it('submits consecutive edits from one event without reading stale values', async () => {
		const submit = vi.fn()
		const form = createForm({ defaultValues: { name: '', email: '' }, onSubmit: submit })
		form.actions.setValue('name', 'Acme')
		form.actions.setValue('email', 'hello@example.com')
		await form.actions.submit()
		expect(submit).toHaveBeenCalledWith({ name: 'Acme', email: 'hello@example.com' })
	})
	it('blocks concurrent submissions and always clears the pending state after rejection', async () => {
		let complete: () => void = () => undefined
		const submit = vi.fn(
			() =>
				new Promise<void>(resolve => {
					complete = resolve
				}),
		)
		const form = createForm({ defaultValues: { name: 'Acme' }, onSubmit: submit })
		const pending = form.actions.submit()
		await form.actions.submit()
		flush()
		expect(submit).toHaveBeenCalledOnce()
		expect(form.state.submitting).toBe(true)
		complete()
		await pending
		flush()
		expect(form.state.submitting).toBe(false)
		const failed = createForm({
			defaultValues: {},
			onSubmit: async () => {
				throw new Error('Save failed')
			},
		})
		await expect(failed.actions.submit()).rejects.toThrow('Save failed')
		flush()
		expect(failed.state.submitting).toBe(false)
	})
	it('preserves cancelled form handlers and external field adapters', () => {
		const submit = vi.fn()
		const ui = mount(() => (
			<Form.Root defaultValues={{ email: '' }} onSubmit={submit}>
				<Form.Frame aria-label='Settings' onSubmit={event => event.preventDefault()}>
					<Form.FieldProvider
						state={{ value: 'external@example.com', touched: false }}
						actions={{ setValue: vi.fn(), blur: vi.fn() }}
						meta={{ name: 'email', id: 'external', errorId: 'external-error' }}
					>
						<Form.Label>Email</Form.Label>
						<Form.Control />
					</Form.FieldProvider>
				</Form.Frame>
			</Form.Root>
		))
		expect((ui.getByLabelText('Email') as HTMLInputElement).value).toBe('external@example.com')
		fireEvent.submit(ui.getByRole('form'))
		expect(submit).not.toHaveBeenCalled()
	})
	it('changes submit feedback reactively and blocks pending presses', () => {
		const clicked = vi.fn()
		let setStatus: (status: SubmitStatus) => void = () => undefined
		const ui = mount(() => {
			const [status, update] = createSignal<SubmitStatus>('pending')
			setStatus = update
			return (
				<SubmitButton.Root status={status()}>
					<SubmitButton.Frame onClick={clicked}>
						<SubmitButton.Status when='pending'>Saving</SubmitButton.Status>
						<SubmitButton.Status when='complete'>Saved</SubmitButton.Status>
					</SubmitButton.Frame>
				</SubmitButton.Root>
			)
		})
		fireEvent.click(ui.getByRole('button', { name: 'Saving' }))
		expect(clicked).not.toHaveBeenCalled()
		setStatus('complete')
		flush()
		fireEvent.click(ui.getByRole('button', { name: 'Saved' }))
		expect(clicked).toHaveBeenCalledOnce()
		expect(ui.getByRole('button').hasAttribute('aria-busy')).toBe(false)
	})
	it('announces pending and complete next to the button, outside its name', () => {
		let setStatus: (status: SubmitStatus) => void = () => undefined
		const ui = mount(() => {
			const [status, update] = createSignal<SubmitStatus>('idle')
			setStatus = update
			return (
				<SubmitButton.Root status={status()} announce={{ pending: 'Saving changes', complete: 'Changes saved' }}>
					<SubmitButton.Frame>
						<SubmitButton.Label>Save</SubmitButton.Label>
					</SubmitButton.Frame>
				</SubmitButton.Root>
			)
		})
		expect(ui.getByRole('status').textContent).toBe('')
		setStatus('pending')
		flush()
		expect(ui.getByRole('status').textContent).toBe('Saving changes')
		expect(ui.getByRole('button').textContent).toBe('Save')
		setStatus('complete')
		flush()
		expect(ui.getByRole('status').textContent).toBe('Changes saved')
	})
})

describe('Midday selection', () => {
	it('navigates scenario cards, skips disabled items, and respects cancelled events', () => {
		const selected = vi.fn()
		const ui = mount(() => (
			<ChatDemoRail.Root defaultValue='one' onValueChange={selected}>
				<ChatDemoRail.Frame aria-label='Scenarios'>
					<ChatDemoRail.Item value='one'>One</ChatDemoRail.Item>
					<ChatDemoRail.Item value='two' disabled>
						Two
					</ChatDemoRail.Item>
					<ChatDemoRail.Item value='three'>Three</ChatDemoRail.Item>
				</ChatDemoRail.Frame>
			</ChatDemoRail.Root>
		))
		const first = ui.getByRole('radio', { name: 'One' })
		first.focus()
		fireEvent.keyDown(first, { key: 'ArrowRight' })
		flush()
		expect(document.activeElement).toBe(ui.getByRole('radio', { name: 'Three' }))
		expect(selected).toHaveBeenCalledWith('three')
		expect(ui.getByRole('radio', { name: 'Three' }).getAttribute('aria-checked')).toBe('true')
	})
	it('retains caller ownership of controlled scenario state', () => {
		const selected = vi.fn()
		const ui = mount(() => (
			<ChatDemoRail.Root value='one' onValueChange={selected}>
				<ChatDemoRail.Frame>
					<ChatDemoRail.Item value='one'>One</ChatDemoRail.Item>
					<ChatDemoRail.Item value='two'>Two</ChatDemoRail.Item>
				</ChatDemoRail.Frame>
			</ChatDemoRail.Root>
		))
		fireEvent.click(ui.getByRole('radio', { name: 'Two' }))
		flush()
		expect(selected).toHaveBeenCalledWith('two')
		expect(ui.getByRole('radio', { name: 'One' }).getAttribute('aria-checked')).toBe('true')
	})
	it('filters options, selects with the keyboard, and creates unmatched options', () => {
		const selected = vi.fn()
		const created = vi.fn()
		const ui = mount(() => (
			<ComboboxDropdown.Root onValueChange={selected}>
				<ComboboxDropdown.Frame>
					<ComboboxDropdown.Input aria-label='Search' />
					<ComboboxDropdown.List>
						<ComboboxDropdown.Item value='Software'>Software</ComboboxDropdown.Item>
						<ComboboxDropdown.Item value='Travel' disabled>
							Travel
						</ComboboxDropdown.Item>
						<ComboboxDropdown.Create onCreate={created}>Create category</ComboboxDropdown.Create>
					</ComboboxDropdown.List>
				</ComboboxDropdown.Frame>
			</ComboboxDropdown.Root>
		))
		const input = ui.getByRole('combobox')
		expect(ui.queryByText('Create category')).toBeNull()
		fireEvent.input(input, { target: { value: 'Soft' } })
		flush()
		expect(ui.queryByRole('option', { name: 'Travel' })).toBeNull()
		fireEvent.keyDown(input, { key: 'ArrowDown' })
		flush()
		expect(input.getAttribute('aria-activedescendant')).toBe(ui.getByRole('option', { name: 'Software' }).id)
		fireEvent.keyDown(input, { key: 'Enter' })
		flush()
		expect(selected).toHaveBeenCalledWith('Software')
		fireEvent.input(input, { target: { value: ' Insurance ' } })
		flush()
		fireEvent.click(ui.getByRole('option', { name: 'Create category' }))
		flush()
		expect(created).toHaveBeenCalledWith('Insurance')
		expect(selected).toHaveBeenLastCalledWith('Insurance')
	})
	it.each([
		['bottom', 100],
		['top', window.innerHeight - 20],
	])('marks the side the dropdown opens on (%s)', (side, triggerTop) => {
		const ui = mount(() => (
			<ComboboxDropdown.Root>
				<ComboboxDropdown.Trigger>Category</ComboboxDropdown.Trigger>
				<ComboboxDropdown.Content data-testid='content'>
					<ComboboxDropdown.Frame>
						<ComboboxDropdown.Input aria-label='Search' />
					</ComboboxDropdown.Frame>
				</ComboboxDropdown.Content>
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
	})
})

describe('Solid chart geometry and interaction', () => {
	it('handles zero, negative, empty, and invalid data without invalid coordinates', () => {
		expect(domainFor([], ['amount'])).toEqual([0, 1])
		expect(domainFor([{ amount: -10 }, { amount: 30 }, { amount: Number.NaN }], ['amount'])).toEqual([-10, 30])
		expect(scaleY(0, [-10, 30], 10, 80)).toBe(70)
		expect(pieArc(0, Math.PI, 100, 60, 120, 120)).not.toMatch(/NaN|Infinity/)
	})
	it('draws reactive series and exposes configured tooltip and legend labels', () => {
		const ui = mount(() => (
			<Chart.Root config={{ revenue: { label: 'Revenue', color: 'currentColor' } }}>
				<Chart.Frame>
					<Chart.Container>
						<Chart.BarChart
							aria-label='Monthly revenue'
							data={[
								{ month: 'Jun', revenue: 120 },
								{ month: 'Jul', revenue: 180 },
							]}
						>
							<Chart.Bar dataKey='revenue' />
							<Chart.XAxis dataKey='month' />
						</Chart.BarChart>
					</Chart.Container>
					<Chart.Tooltip>
						<Chart.TooltipContent />
					</Chart.Tooltip>
					<Chart.LegendContent />
				</Chart.Frame>
			</Chart.Root>
		))
		expect(ui.getByText('Revenue')).toBeDefined()
		const plot = ui.getByRole('img', { name: 'Monthly revenue' })
		fireEvent.focus(plot)
		flush()
		expect(ui.getByRole('status').textContent).toContain('120')
		fireEvent.keyDown(plot, { key: 'ArrowRight' })
		flush()
		expect(ui.getByRole('status').textContent).toContain('180')
		fireEvent.keyDown(plot, { key: 'Escape' })
		flush()
		expect(ui.queryByRole('status')).toBeNull()
		expect(plot.querySelectorAll('rect')).toHaveLength(2)
	})
})
