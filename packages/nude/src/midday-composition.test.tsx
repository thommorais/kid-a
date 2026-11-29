import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { Chart } from './chart'
import { ComboboxDropdown } from './combobox-dropdown'
import { Form } from './form'
import { SubmitButton } from './submit-button'

const FormDemo = ({ onSubmit }: { onSubmit: (values: { email: string }) => void }) => {
	const methods = useForm({ defaultValues: { email: '' } })
	return (
		<Form.Provider {...methods}>
			<Form.Frame onSubmit={methods.handleSubmit(onSubmit)}>
				<Form.Field name='email' rules={{ required: 'Email is required' }}>
					<Form.Item>
						<Form.Label>Email</Form.Label>
						<Form.Control>
							<input />
						</Form.Control>
						<Form.Description>Work email</Form.Description>
						<Form.Error />
					</Form.Item>
				</Form.Field>
				<button type='submit'>Save</button>
			</Form.Frame>
		</Form.Provider>
	)
}

describe('Midday compositions', () => {
	it('binds a native checkbox to the boolean form value on mount, change and reset', async () => {
		const submit = vi.fn()
		const Demo = () => {
			const methods = useForm({ defaultValues: { enabled: true } })
			return (
				<Form.Provider {...methods}>
					<Form.Frame onSubmit={methods.handleSubmit(submit)}>
						<Form.Field name='enabled'>
							<Form.Item>
								<Form.Control>
									<input type='checkbox' />
								</Form.Control>
							</Form.Item>
						</Form.Field>
						<button type='submit'>Save</button>
						<button type='button' onClick={() => methods.reset()}>
							Reset
						</button>
					</Form.Frame>
				</Form.Provider>
			)
		}
		render(<Demo />)
		const input = screen.getByRole('checkbox') as HTMLInputElement
		expect(input.checked).toBe(true)
		await userEvent.click(input)
		await userEvent.click(screen.getByText('Save'))
		expect(submit.mock.calls[0]?.[0]).toEqual({ enabled: false })
		await userEvent.click(screen.getByText('Reset'))
		expect(input.checked).toBe(true)
	})

	it('blocks pending submissions, preserves disabled state, and permits completed submissions', async () => {
		const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
		const view = render(
			<form onSubmit={onSubmit}>
				<SubmitButton.Root status='pending'>
					<SubmitButton.Frame>
						<SubmitButton.Status when='pending'>Saving</SubmitButton.Status>
					</SubmitButton.Frame>
				</SubmitButton.Root>
			</form>,
		)
		await userEvent.click(screen.getByRole('button'))
		expect(onSubmit).not.toHaveBeenCalled()
		expect(screen.getByRole('button').getAttribute('aria-busy')).toBe('true')
		view.rerender(
			<form onSubmit={onSubmit}>
				<SubmitButton.Root status='complete'>
					<SubmitButton.Frame>
						<SubmitButton.Label>Saved</SubmitButton.Label>
					</SubmitButton.Frame>
				</SubmitButton.Root>
			</form>,
		)
		await userEvent.click(screen.getByRole('button', { name: 'Saved' }))
		expect(onSubmit).toHaveBeenCalledOnce()
	})
	it('announces pending and complete next to the button, outside its name', () => {
		const announce = { pending: 'Saving changes', complete: 'Changes saved' }
		const button = (status: 'idle' | 'pending' | 'complete') => (
			<SubmitButton.Root status={status} announce={announce}>
				<SubmitButton.Frame>
					<SubmitButton.Label>Save</SubmitButton.Label>
				</SubmitButton.Frame>
			</SubmitButton.Root>
		)
		const view = render(button('idle'))
		expect(screen.getByRole('status').textContent).toBe('')

		view.rerender(button('pending'))
		expect(screen.getByRole('status').textContent).toBe('Saving changes')
		expect(screen.getByRole('button').textContent).toBe('Save')

		view.rerender(button('complete'))
		expect(screen.getByRole('status').textContent).toBe('Changes saved')
	})
	it('binds form values and connects accessible validation errors', async () => {
		const onSubmit = vi.fn()
		render(<FormDemo onSubmit={onSubmit} />)
		await userEvent.click(screen.getByRole('button', { name: 'Save' }))
		expect((await screen.findByRole('alert')).textContent).toBe('Email is required')
		expect(screen.getByLabelText('Email').getAttribute('aria-invalid')).toBe('true')
		expect(
			screen
				.getByLabelText('Email')
				.getAttribute('aria-describedby')
				?.split(' ')
				.map(id => document.getElementById(id)?.textContent)
				.join(' '),
		).toBe('Work email Email is required')
		await userEvent.type(screen.getByLabelText('Email'), 'hello@example.com')
		await userEvent.click(screen.getByRole('button', { name: 'Save' }))
		await waitFor(() => expect(onSubmit).toHaveBeenCalled())
		expect(onSubmit.mock.calls[0]?.[0]).toEqual({ email: 'hello@example.com' })
	})
	it('offers creation only for an unmatched query and closes the popover on creation', async () => {
		const create = vi.fn()
		const select = vi.fn()
		render(
			<ComboboxDropdown.Root onValueChange={select}>
				<ComboboxDropdown.Trigger>Choose</ComboboxDropdown.Trigger>
				<ComboboxDropdown.Content>
					<ComboboxDropdown.Frame>
						<ComboboxDropdown.Input aria-label='Search' />
						<ComboboxDropdown.List>
							<ComboboxDropdown.Item value='Apple'>Apple</ComboboxDropdown.Item>
							<ComboboxDropdown.Create onCreate={create}>Create item</ComboboxDropdown.Create>
						</ComboboxDropdown.List>
					</ComboboxDropdown.Frame>
				</ComboboxDropdown.Content>
			</ComboboxDropdown.Root>,
		)
		await userEvent.click(screen.getByRole('button', { name: 'Choose' }))
		expect(screen.queryByText('Create item')).toBeNull()
		await userEvent.type(screen.getByRole('combobox'), 'Apple')
		expect(screen.queryByText('Create item')).toBeNull()
		await userEvent.clear(screen.getByRole('combobox'))
		await userEvent.type(screen.getByRole('combobox'), 'Pear')
		await userEvent.click(await screen.findByText('Create item'))
		expect(create).toHaveBeenCalledWith('Pear')
		expect(select).toHaveBeenCalledWith('Pear')
		await waitFor(() => expect(screen.queryByRole('combobox')).toBeNull())
	})
	it('resolves configured chart labels and supports custom tooltip children', () => {
		const view = render(
			<Chart.Root config={{ revenue: { label: 'Revenue' } }}>
				<Chart.TooltipContent active label='November' payload={[{ dataKey: 'revenue', value: 120 }]} />
			</Chart.Root>,
		)
		expect(screen.getByText('Revenue')).toBeTruthy()
		expect(screen.getByText('120')).toBeTruthy()
		view.rerender(
			<Chart.Provider state={{ config: {} }} actions={{}} meta={{}}>
				<Chart.TooltipContent active payload={[{ value: 1 }]}>
					<strong>Custom tooltip</strong>
				</Chart.TooltipContent>
			</Chart.Provider>,
		)
		expect(screen.getByText('Custom tooltip')).toBeTruthy()
		expect(screen.queryByText('Revenue')).toBeNull()
	})
	it('resolves pie tooltip labels by category when the data key is a shared value field', () => {
		render(
			<Chart.Root config={{ software: { label: 'Software subscriptions', color: 'currentColor' } }}>
				<Chart.TooltipContent active payload={[{ dataKey: 'value', name: 'software', value: 5400 }]} />
				<Chart.LegendContent payload={[{ dataKey: 'value', value: 'software' }]} />
			</Chart.Root>,
		)
		expect(screen.getAllByText('Software subscriptions')).toHaveLength(2)
		expect(screen.getByText('5400')).toBeTruthy()
	})
})
