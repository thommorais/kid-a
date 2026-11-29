import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './button'
import { ComboboxDropdown } from './combobox-dropdown'
import { Form, useForm } from './form'
import { Input } from './input'
import { SubmitButton } from './submit-button'

const EmailForm = ({ onSubmit }: { onSubmit: (values: { email: string }) => void }) => {
	const methods = useForm({ defaultValues: { email: '' } })
	return (
		<Form.Provider {...methods}>
			<Form.Frame onSubmit={methods.handleSubmit(onSubmit)}>
				<Form.Field name='email' rules={{ required: 'Enter your email' }}>
					<Form.Item>
						<Form.Label>Email</Form.Label>
						<Form.Control>
							<Input />
						</Form.Control>
						<Form.Description>Use your work email.</Form.Description>
						<Form.Error />
					</Form.Item>
				</Form.Field>
				<Button type='submit'>Save</Button>
			</Form.Frame>
		</Form.Provider>
	)
}
const CategoryPicker = ({ onCreate }: { onCreate: (value: string) => void }) => {
	const [items, setItems] = useState(['Software', 'Travel'])
	const [value, setValue] = useState<string | null>(null)
	return (
		<ComboboxDropdown.Root value={value} onValueChange={setValue}>
			<ComboboxDropdown.Trigger>
				<ComboboxDropdown.Value placeholder='Choose a category'>{value}</ComboboxDropdown.Value>
			</ComboboxDropdown.Trigger>
			<ComboboxDropdown.Content>
				<ComboboxDropdown.Frame>
					<ComboboxDropdown.Input aria-label='Search categories' />
					<ComboboxDropdown.List>
						{items.map(item => (
							<ComboboxDropdown.Item key={item} value={item}>
								{item}
							</ComboboxDropdown.Item>
						))}
						<ComboboxDropdown.Create
							onCreate={item => {
								onCreate(item)
								setItems(previous => [...previous, item])
							}}
						>
							Create category
						</ComboboxDropdown.Create>
					</ComboboxDropdown.List>
				</ComboboxDropdown.Frame>
			</ComboboxDropdown.Content>
		</ComboboxDropdown.Root>
	)
}

describe('Lotus Midday composition', () => {
	it('keeps input values, validation, and accessible form wiring', async () => {
		const submit = vi.fn()
		render(<EmailForm onSubmit={submit} />)
		await userEvent.click(screen.getByRole('button', { name: 'Save' }))
		const error = await screen.findByRole('alert')
		const input = screen.getByLabelText('Email')
		expect(input.getAttribute('aria-invalid')).toBe('true')
		expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(error.id)
		expect(submit).not.toHaveBeenCalled()
		await userEvent.type(input, 'hello@example.com')
		await userEvent.click(screen.getByRole('button', { name: 'Save' }))
		await waitFor(() => expect(submit).toHaveBeenCalled())
		expect(submit.mock.calls[0]?.[0]).toEqual({ email: 'hello@example.com' })
	})
	it('preserves refs and pending behavior through submit variants and status changes', async () => {
		const click = vi.fn()
		const ref = createRef<HTMLButtonElement>()
		const view = render(
			<SubmitButton.Root status='pending'>
				<SubmitButton.Frame type='button' ref={ref} tone='coral' size='lg' onClick={click}>
					<SubmitButton.Status when='pending'>
						<SubmitButton.Label>Saving</SubmitButton.Label>
					</SubmitButton.Status>
				</SubmitButton.Frame>
			</SubmitButton.Root>,
		)
		const button = screen.getByRole('button', { name: 'Saving' })
		expect(ref.current).toBe(button)
		await userEvent.click(button)
		expect(click).not.toHaveBeenCalled()
		expect(button.getAttribute('aria-busy')).toBe('true')
		view.rerender(
			<SubmitButton.Root status='complete'>
				<SubmitButton.Frame type='button' ref={ref} tone='outline' size='lg' onClick={click}>
					<SubmitButton.Status when='complete'>
						<SubmitButton.Label>Saved</SubmitButton.Label>
					</SubmitButton.Status>
				</SubmitButton.Frame>
			</SubmitButton.Root>,
		)
		expect(screen.getByRole('button', { name: 'Saved' })).toBe(button)
		expect(button.hasAttribute('tone')).toBe(false)
		expect(button.hasAttribute('size')).toBe(false)
		await userEvent.click(button)
		expect(click).toHaveBeenCalledOnce()
	})
	it('creates an unmatched category, updates the trigger, and closes the popover', async () => {
		const create = vi.fn()
		render(<CategoryPicker onCreate={create} />)
		await userEvent.click(screen.getByRole('button', { name: 'Choose a category' }))
		await userEvent.type(screen.getByRole('combobox'), 'Insurance')
		await userEvent.click(await screen.findByRole('option', { name: 'Create category' }))
		expect(create).toHaveBeenCalledExactlyOnceWith('Insurance')
		await waitFor(() => expect(screen.queryByRole('combobox')).toBeNull())
		expect(screen.getByRole('button', { name: 'Insurance' })).toBeTruthy()
	})
})
