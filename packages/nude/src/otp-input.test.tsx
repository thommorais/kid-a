import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { OtpInput } from './otp-input'

const renderOtp = (props: React.ComponentProps<typeof OtpInput.Root> = {}) =>
	render(
		<OtpInput.Root {...props}>
			{[0, 1, 2, 3].map(index => (
				<OtpInput.Slot key={index} aria-label={`Digit ${index + 1}`} />
			))}
			<OtpInput.Hidden />
		</OtpInput.Root>,
	)

describe('OtpInput', () => {
	it('renders one box per slot', () => {
		renderOtp()

		expect(screen.getAllByRole('textbox')).toHaveLength(4)
	})

	it('shows a default value across the slots', () => {
		renderOtp({ defaultValue: '12' })

		const values = screen.getAllByRole('textbox').map(input => (input as HTMLInputElement).value)
		expect(values).toEqual(['1', '2', '', ''])
	})

	it('reports the code as it is typed', () => {
		const onValueChange = vi.fn()
		renderOtp({ onValueChange })
		const first = screen.getByLabelText('Digit 1')

		fireEvent.change(first, { target: { value: '7' } })

		expect(onValueChange).toHaveBeenCalledWith('7')
	})

	it('rejects characters that fail numeric validation', () => {
		const onValueChange = vi.fn()
		renderOtp({ onValueChange, validationType: 'numeric' })

		fireEvent.change(screen.getByLabelText('Digit 1'), { target: { value: 'x' } })

		expect(onValueChange).not.toHaveBeenCalled()
	})
})

it('pastes a filtered code and submits it as a single field', () => {
	const change = vi.fn()
	render(
		<form aria-label='Verify'>
			<OtpInput.Root name='code' defaultValue='1' onValueChange={change}>
				<OtpInput.Slot />
				<OtpInput.Slot />
				<OtpInput.Slot />
				<OtpInput.Slot />
				<OtpInput.Hidden />
			</OtpInput.Root>
		</form>,
	)
	const fields = screen.getAllByRole<HTMLInputElement>('textbox')
	const form = screen.getByRole<HTMLFormElement>('form')
	fireEvent.paste(fields[0]!, { clipboardData: { getData: () => '23-45 6' } })
	expect(change).toHaveBeenCalledExactlyOnceWith('2345')
	expect(fields.map(field => field.value)).toEqual(['2', '3', '4', '5'])
	expect(new FormData(form).getAll('code')).toEqual(['2345'])
	expect(document.activeElement).toBe(fields[3])
	act(() => form.reset())
	expect(new FormData(form).get('code')).toBe('1')
	expect(fields.map(field => field.value)).toEqual(['1', '', '', ''])
})

it('accepts SMS autofill, advances focus, and submits only when complete', () => {
	const submit = vi.fn()
	const change = vi.fn()
	renderOtp({ autoSubmit: true, onAutoSubmit: submit, onValueChange: change })
	const fields = screen.getAllByRole<HTMLInputElement>('textbox')
	expect(fields[0]!.autocomplete).toBe('one-time-code')
	fireEvent.change(fields[0]!, { target: { value: '4' } })
	expect(document.activeElement).toBe(fields[1])
	expect(submit).not.toHaveBeenCalled()
	fireEvent.input(fields[1]!, { target: { value: '0912' } })
	expect(change).toHaveBeenLastCalledWith('0912')
	expect(submit).toHaveBeenCalledExactlyOnceWith('0912')
	expect(fields.map(field => field.value)).toEqual(['0', '9', '1', '2'])
})

it('honors custom sanitization, controlled values and read-only slots', () => {
	const change = vi.fn()
	const view = (readOnly: boolean) => (
		<OtpInput.Root
			value='A'
			validationType='none'
			sanitizeValue={(value: string) => value.toUpperCase()}
			readOnly={readOnly}
			onValueChange={change}
		>
			<OtpInput.Slot index={0} />
			<OtpInput.Slot index={1} />
		</OtpInput.Root>
	)
	const { rerender } = render(view(false))
	const fields = screen.getAllByRole<HTMLInputElement>('textbox')
	fireEvent.change(fields[1]!, { target: { value: 'b' } })
	expect(change).toHaveBeenCalledExactlyOnceWith('AB')
	expect(fields[1]!.value).toBe('')
	rerender(view(true))
	fireEvent.paste(fields[0]!, { clipboardData: { getData: () => 'cd' } })
	expect(change).toHaveBeenCalledOnce()
})

it('navigates slots in RTL and deletes the previous character from an empty slot', () => {
	renderOtp({ dir: 'rtl', defaultValue: '12' })
	const fields = screen.getAllByRole<HTMLInputElement>('textbox')
	fields[1]!.focus()
	fireEvent.keyDown(fields[1]!, { key: 'ArrowLeft' })
	expect(document.activeElement).toBe(fields[2])
	fireEvent.keyDown(fields[2]!, { key: 'Backspace' })
	expect(fields.map(field => field.value)).toEqual(['1', '', '', ''])
	expect(document.activeElement).toBe(fields[1])
})

it('submits the completed hidden value to an external form and omits disabled fields', () => {
	const submit = vi.fn()
	render(
		<>
			<form
				id='verify'
				onSubmit={event => {
					event.preventDefault()
					submit(new FormData(event.currentTarget).getAll('code'))
				}}
			/>
			<OtpInput.Root form='verify' name='code' autoSubmit>
				<OtpInput.Slot aria-label='Code' />
				<OtpInput.Slot />
				<OtpInput.Hidden />
			</OtpInput.Root>
			<OtpInput.Root form='verify' name='code' disabled defaultValue='1'>
				<OtpInput.Slot />
				<OtpInput.Hidden />
			</OtpInput.Root>
		</>,
	)
	fireEvent.paste(screen.getByLabelText('Code'), { clipboardData: { getData: () => '08' } })
	expect(submit).toHaveBeenCalledExactlyOnceWith(['08'])
})
