import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { QuantityInput } from './quantity-input'

const renderInput = (props: React.ComponentProps<typeof QuantityInput.Root> = {}) =>
	render(
		<QuantityInput.Root {...props}>
			<QuantityInput.Decrement />
			<QuantityInput.Field aria-label='Quantity' />
			<QuantityInput.Increment />
		</QuantityInput.Root>,
	)

const field = () => screen.getByRole('spinbutton', { name: 'Quantity' }) as HTMLInputElement
const minus = () => screen.getByRole('button', { name: 'Decrease' })
const plus = () => screen.getByRole('button', { name: 'Increase' })

describe('QuantityInput', () => {
	it('shows the default value', () => {
		renderInput({ defaultValue: 3 })

		expect(field().value).toBe('3')
		expect(field().getAttribute('aria-valuenow')).toBe('3')
	})

	it('steps with the buttons and reports each change', () => {
		const onValueChange = vi.fn()
		renderInput({ defaultValue: 3, step: 2, onValueChange })

		fireEvent.click(plus())
		expect(field().value).toBe('5')

		fireEvent.click(minus())
		fireEvent.click(minus())
		expect(field().value).toBe('1')
		expect(onValueChange).toHaveBeenNthCalledWith(1, 5)
		expect(onValueChange).toHaveBeenLastCalledWith(1)
	})

	it('stops at the bounds and disables the matching button', () => {
		renderInput({ defaultValue: 1, min: 0, max: 2 })

		fireEvent.click(plus())
		expect(field().value).toBe('2')
		expect(plus().hasAttribute('disabled')).toBe(true)

		fireEvent.click(minus())
		fireEvent.click(minus())
		expect(field().value).toBe('0')
		expect(minus().hasAttribute('disabled')).toBe(true)
		expect(field().getAttribute('aria-valuemin')).toBe('0')
		expect(field().getAttribute('aria-valuemax')).toBe('2')
	})

	it('lets you type freely, then clamps on blur', () => {
		const onValueChange = vi.fn()
		renderInput({ defaultValue: 1, max: 10, onValueChange })

		fireEvent.change(field(), { target: { value: '99' } })
		expect(field().value).toBe('99')
		expect(onValueChange).not.toHaveBeenCalled()

		fireEvent.blur(field())
		expect(field().value).toBe('10')
		expect(onValueChange).toHaveBeenCalledWith(10)
	})

	it('commits on Enter and keeps the old value for text that is not a number', () => {
		renderInput({ defaultValue: 4 })

		fireEvent.change(field(), { target: { value: '7' } })
		fireEvent.keyDown(field(), { key: 'Enter' })
		expect(field().value).toBe('7')

		fireEvent.change(field(), { target: { value: 'abc' } })
		fireEvent.blur(field())
		expect(field().value).toBe('7')
	})

	it('steps with the arrow keys', () => {
		renderInput({ defaultValue: 5 })

		fireEvent.keyDown(field(), { key: 'ArrowUp' })
		fireEvent.keyDown(field(), { key: 'ArrowUp' })
		fireEvent.keyDown(field(), { key: 'ArrowDown' })

		expect(field().value).toBe('6')
	})

	it('steps from the typed quantity before blur', () => {
		renderInput({ defaultValue: 1 })
		fireEvent.change(field(), { target: { value: '20' } })
		fireEvent.keyDown(field(), { key: 'ArrowUp' })
		expect(field().value).toBe('21')
	})

	it('follows a controlled value', () => {
		const { rerender } = render(
			<QuantityInput.Root value={2}>
				<QuantityInput.Field aria-label='Quantity' />
			</QuantityInput.Root>,
		)
		expect(field().value).toBe('2')

		rerender(
			<QuantityInput.Root value={9}>
				<QuantityInput.Field aria-label='Quantity' />
			</QuantityInput.Root>,
		)
		expect(field().value).toBe('9')
	})

	it('is inert when disabled', () => {
		const onValueChange = vi.fn()
		renderInput({ defaultValue: 1, disabled: true, onValueChange })

		fireEvent.click(plus())

		expect(field().disabled).toBe(true)
		expect(onValueChange).not.toHaveBeenCalled()
	})

	it('has a unit part next to the field', () => {
		render(
			<QuantityInput.Root defaultValue={12}>
				<QuantityInput.Field aria-label='Weight' />
				<QuantityInput.Unit data-testid='unit'>kg</QuantityInput.Unit>
			</QuantityInput.Root>,
		)
		const unit = screen.getByTestId('unit')

		expect(unit.tagName).toBe('SPAN')
		expect(unit.dataset.slot).toBe('quantity-input-unit')
		expect(unit.textContent).toBe('kg')
	})

	const renderWeight = (describedBy?: string) =>
		render(
			<QuantityInput.Root defaultValue={12}>
				<QuantityInput.Field aria-label='Weight' aria-describedby={describedBy} />
				<QuantityInput.Unit data-testid='unit'>kg</QuantityInput.Unit>
			</QuantityInput.Root>,
		)

	const weight = () => screen.getByRole('spinbutton', { name: 'Weight' })

	it('describes the field with its unit part, so the unit is announced with the value', () => {
		renderWeight()
		const unit = screen.getByTestId('unit')

		expect(unit.id).not.toBe('')
		expect(weight().getAttribute('aria-describedby')).toBe(unit.id)
	})

	it('keeps a description the caller gave and adds the unit after it', () => {
		renderWeight('hint')

		expect(weight().getAttribute('aria-describedby')).toBe(`hint ${screen.getByTestId('unit').id}`)
	})

	it('has no description without a unit part', () => {
		renderInput({ defaultValue: 3 })

		expect(field().hasAttribute('aria-describedby')).toBe(false)
	})

	it('drops the description when the unit part leaves', () => {
		const { rerender } = renderWeight()

		rerender(
			<QuantityInput.Root defaultValue={12}>
				<QuantityInput.Field aria-label='Weight' />
			</QuantityInput.Root>,
		)

		expect(weight().hasAttribute('aria-describedby')).toBe(false)
	})
})
