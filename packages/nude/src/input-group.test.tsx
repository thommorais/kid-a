import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { InputGroup } from './input-group'

const type = (control: HTMLElement, value: string) => fireEvent.input(control, { target: { value } })

describe('InputGroup', () => {
	it('is a group that marks itself filled while its control holds text', () => {
		render(
			<InputGroup.Root aria-label='Search'>
				<InputGroup.Input aria-label='Query' />
			</InputGroup.Root>,
		)
		const group = screen.getByRole('group', { name: 'Search' })
		const input = screen.getByRole('textbox', { name: 'Query' })

		expect(group.dataset.slot).toBe('input-group')
		expect(input.dataset.slot).toBe('input-group-control')
		expect(group.dataset.filled).toBeUndefined()

		type(input, 'cats')
		expect(group.dataset.filled).toBe('')
	})

	it('focuses the control when the user presses on an addon, but not on a button inside it', () => {
		render(
			<InputGroup.Root>
				<InputGroup.Addon align='inline-end' data-testid='addon'>
					<InputGroup.Text>USD</InputGroup.Text>
					<InputGroup.Button>Go</InputGroup.Button>
				</InputGroup.Addon>
				<InputGroup.Input aria-label='Amount' />
			</InputGroup.Root>,
		)
		const addon = screen.getByTestId('addon')
		const input = screen.getByRole('textbox')

		expect(addon.dataset.slot).toBe('input-group-addon')
		expect(addon.dataset.align).toBe('inline-end')
		expect(screen.getByText('USD').dataset.slot).toBe('input-group-text')
		expect(screen.getByRole('button', { name: 'Go' }).getAttribute('type')).toBe('button')

		fireEvent.mouseDown(screen.getByRole('button', { name: 'Go' }))
		expect(document.activeElement).not.toBe(input)

		fireEvent.mouseDown(screen.getByText('USD'))
		expect(document.activeElement).toBe(input)
	})

	it('hides the clear button while there is nothing to clear', () => {
		render(
			<InputGroup.Root>
				<InputGroup.Input aria-label='Query' />
				<InputGroup.Clear>x</InputGroup.Clear>
			</InputGroup.Root>,
		)
		const clear = screen.getByText('x')

		expect(clear.dataset.slot).toBe('input-group-clear')
		expect(clear.getAttribute('aria-hidden')).toBe('true')
		expect(clear.dataset.visible).toBeUndefined()

		type(screen.getByRole('textbox'), 'cats')
		expect(clear.getAttribute('aria-hidden')).toBeNull()
		expect(clear.dataset.visible).toBe('')
		expect(clear.getAttribute('aria-label')).toBe('Clear')
	})

	it('clears a controlled control through its own change handler', () => {
		const onClear = vi.fn()
		const Controlled = () => {
			const [value, setValue] = useState('cats')
			return (
				<InputGroup.Root>
					<InputGroup.Input aria-label='Query' value={value} onChange={event => setValue(event.target.value)} />
					<InputGroup.Clear onClear={onClear}>x</InputGroup.Clear>
				</InputGroup.Root>
			)
		}
		render(<Controlled />)
		const input = screen.getByRole('textbox') as HTMLInputElement

		fireEvent.click(screen.getByText('x'))

		expect(input.value).toBe('')
		expect(onClear).toHaveBeenCalledOnce()
		expect(document.activeElement).toBe(input)
	})

	it('clears on Escape when the group has a clear button', () => {
		render(
			<InputGroup.Root>
				<InputGroup.Input aria-label='Query' defaultValue='cats' />
				<InputGroup.Clear>x</InputGroup.Clear>
			</InputGroup.Root>,
		)
		const input = screen.getByRole('textbox') as HTMLInputElement
		fireEvent.keyDown(input, { key: 'Escape' })

		expect(input.value).toBe('')
	})

	it('leaves the text on Escape without a clear button', () => {
		render(
			<InputGroup.Root>
				<InputGroup.Input aria-label='Query' defaultValue='cats' />
			</InputGroup.Root>,
		)
		const input = screen.getByRole('textbox') as HTMLInputElement
		fireEvent.keyDown(input, { key: 'Escape' })

		expect(input.value).toBe('cats')
	})

	it('shows and hides a password', () => {
		const onRevealedChange = vi.fn()
		const { container } = render(
			<InputGroup.Root onRevealedChange={onRevealedChange}>
				<InputGroup.Input aria-label='Password' type='password' />
				<InputGroup.PasswordToggle>eye</InputGroup.PasswordToggle>
			</InputGroup.Root>,
		)
		const input = container.querySelector('input') as HTMLInputElement
		const toggle = screen.getByRole('button', { name: 'Show password' })

		expect(toggle.dataset.slot).toBe('input-group-password-toggle')
		expect(toggle.getAttribute('aria-pressed')).toBe('false')

		fireEvent.click(toggle)
		expect(input.type).toBe('text')
		expect(toggle.getAttribute('aria-pressed')).toBe('true')
		expect(toggle.dataset.revealed).toBe('')
		expect(onRevealedChange).toHaveBeenCalledWith(true)
	})

	it('hides the password again when its form submits', () => {
		const { container } = render(
			<form onSubmit={event => event.preventDefault()}>
				<InputGroup.Root>
					<InputGroup.Input aria-label='Password' type='password' />
					<InputGroup.PasswordToggle>eye</InputGroup.PasswordToggle>
				</InputGroup.Root>
			</form>,
		)
		const input = container.querySelector('input') as HTMLInputElement
		fireEvent.click(screen.getByRole('button'))
		expect(input.type).toBe('text')

		act(() => {
			fireEvent.submit(container.querySelector('form') as HTMLFormElement)
		})
		expect(input.type).toBe('password')
	})

	it('counts the characters against the limit and announces when the limit is near', () => {
		render(
			<InputGroup.Root>
				<InputGroup.Input aria-label='Bio' maxLength={10} />
				<InputGroup.Count threshold={2} data-testid='count' />
			</InputGroup.Root>,
		)
		const count = screen.getByTestId('count')
		const input = screen.getByRole('textbox')

		expect(count.dataset.slot).toBe('input-group-count')
		expect(count.textContent).toBe('0/10')
		expect(count.dataset.state).toBeUndefined()

		type(input, '12345678')
		expect(count.dataset.state).toBe('near')
		expect(screen.getByRole('status').textContent).toBe('2 characters left')

		type(input, '1234567890')
		expect(count.dataset.state).toBe('limit')
		expect(screen.getByRole('status').textContent).toBe('Character limit reached')
	})

	it('treats a textarea as its control', () => {
		render(
			<InputGroup.Root data-testid='group'>
				<InputGroup.Textarea aria-label='Note' />
			</InputGroup.Root>,
		)
		const textarea = screen.getByRole('textbox')

		expect(textarea.tagName).toBe('TEXTAREA')
		type(textarea, 'hi')
		expect(screen.getByTestId('group').dataset.filled).toBe('')
	})

	it('throws when a clear button has no group', () => {
		expect(() => render(<InputGroup.Clear />)).toThrow(/InputGroup.Root/)
	})
})
