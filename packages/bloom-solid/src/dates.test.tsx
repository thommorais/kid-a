import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Calendar } from './calendar.jsx'
import { DateInput } from './date-input.jsx'
import { DatePicker } from './date-picker.jsx'
import { DateRangePicker } from './date-range-picker.jsx'
import { Drawer } from './drawer.jsx'
import { MonthPicker } from './month-picker.jsx'
import { MonthStepper } from './month-stepper.jsx'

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

const click = (element: Element) => {
	fireEvent.click(element)
	flush()
}

const slot = <E extends Element = HTMLElement>(name: string) => {
	const element = document.querySelector<E>(`[data-slot=${name}]`)
	if (!element) throw new Error(`missing ${name}`)
	return element
}

afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
})

const MonthCalendar = () => (
	<Calendar.Frame>
		<Calendar.Header>
			<Calendar.Heading />
			<Calendar.Previous />
			<Calendar.Next />
		</Calendar.Header>
		<Calendar.Weekdays />
		<Calendar.Days class='consumer-days' />
	</Calendar.Frame>
)

describe('styled calendar', () => {
	it('styles each day by its state and keeps consumer classes', () => {
		const ui = mount(() => (
			<Calendar.Root locale='en-US' defaultValue={new Date(2024, 2, 15)}>
				<MonthCalendar />
			</Calendar.Root>
		))
		const selected = ui.getByRole('button', { name: 'Friday, March 15, 2024' })
		const idle = ui.getByRole('button', { name: 'Thursday, March 14, 2024' })

		const selectedClass = selected.className
		const idleClass = idle.className

		expect(selected.dataset.state).toBe('selected')
		expect(idle.dataset.state).toBe('idle')
		expect(selectedClass).not.toBe(idleClass)
		expect(slot('calendar-days').classList.contains('consumer-days')).toBe(true)
		expect(slot('calendar-days').classList.contains('grid-cols-7')).toBe(true)

		click(idle)

		expect(idle.dataset.state).toBe('selected')
		expect(idle.className).toBe(selectedClass)
		expect(selected.className).toBe(idleClass)
	})

	it('draws a chevron in the step buttons unless the consumer passes content', () => {
		const ui = mount(() => (
			<Calendar.Root locale='en-US' defaultMonth={new Date(2024, 2, 1)}>
				<Calendar.Header>
					<Calendar.Heading />
					<Calendar.Previous />
					<Calendar.Next>Later</Calendar.Next>
				</Calendar.Header>
				<Calendar.Days />
			</Calendar.Root>
		))
		const previous = ui.getByRole('button', { name: 'Previous' })
		const next = ui.getByRole('button', { name: 'Next' })

		expect(previous.dataset.slot).toBe('calendar-previous')
		expect(previous.querySelector('svg')).not.toBeNull()
		expect(next.querySelector('svg')).toBeNull()
		expect(next.textContent).toBe('Later')

		click(next)

		expect(slot('calendar-heading').textContent).toBe('April 2024')
	})
})

describe('styled drawer', () => {
	it('adds the handle, keeps the nude wiring and closes from Close', async () => {
		const ui = mount(() => (
			<Drawer.Root>
				<Drawer.Trigger>Open</Drawer.Trigger>
				<Drawer.Content class='consumer-drawer'>
					<Drawer.Title>Move</Drawer.Title>
					<Drawer.Close>Cancel</Drawer.Close>
				</Drawer.Content>
			</Drawer.Root>
		))

		click(ui.getByRole('button', { name: 'Open' }))
		const drawer = ui.getByRole('dialog', { name: 'Move' }) as HTMLDialogElement

		expect(drawer.open).toBe(true)
		expect(drawer.dataset.slot).toBe('drawer-content')
		expect(drawer.classList.contains('consumer-drawer')).toBe(true)
		expect(drawer.firstElementChild?.getAttribute('data-slot')).toBe('drawer-handle')

		click(ui.getByRole('button', { name: 'Cancel' }))
		await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
		await Promise.resolve()
		flush()

		expect(drawer.open).toBe(false)
	})
})

describe('styled drawer on the right side', () => {
	it('sits on the right edge at full height, without the handle', () => {
		const ui = mount(() => (
			<Drawer.Root>
				<Drawer.Trigger>Open</Drawer.Trigger>
				<Drawer.Content side='right'>
					<Drawer.Title>Move</Drawer.Title>
				</Drawer.Content>
			</Drawer.Root>
		))

		click(ui.getByRole('button', { name: 'Open' }))
		const drawer = ui.getByRole('dialog', { name: 'Move' }) as HTMLDialogElement

		expect(drawer.dataset.side).toBe('right')
		expect(drawer.querySelector('[data-slot="drawer-handle"]')).toBeNull()
		expect(drawer.className).toContain('right-0')
		expect(drawer.className).toContain('h-dvh')
		expect(drawer.className).not.toContain('bottom-0')
	})
})

describe('styled pickers', () => {
	it('opens the date picker from the styled trigger and shows the picked day', () => {
		const onValueChange = vi.fn()
		const ui = mount(() => (
			<DatePicker.Root locale='en-US' onValueChange={onValueChange}>
				<DatePicker.Trigger class='consumer-trigger'>
					<DatePicker.Value placeholder='First run' />
				</DatePicker.Trigger>
				<DatePicker.Content>
					<DatePicker.Title>First run</DatePicker.Title>
					<DatePicker.Calendar defaultMonth={new Date(2024, 2, 1)}>
						<Calendar.Days />
					</DatePicker.Calendar>
				</DatePicker.Content>
			</DatePicker.Root>
		))
		const trigger = slot<HTMLButtonElement>('date-picker-trigger')

		expect(trigger.classList.contains('consumer-trigger')).toBe(true)
		expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
		expect(slot('date-picker-value').dataset.placeholder).toBe('true')

		click(trigger)
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		click(ui.getByRole('button', { name: 'Friday, March 15, 2024' }))

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 15))
		expect(slot('date-picker-value').textContent).toBe('Mar 15, 2024')
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
	})

	it('marks the range between two picked days through the styled cells', () => {
		const ui = mount(() => (
			<DateRangePicker.Root locale='en-US' defaultValue={{ from: new Date(2024, 2, 5), to: new Date(2024, 2, 8) }}>
				<DateRangePicker.Trigger>
					<DateRangePicker.Value />
				</DateRangePicker.Trigger>
				<DateRangePicker.Content>
					<DateRangePicker.Title>Period</DateRangePicker.Title>
					<DateRangePicker.Calendar defaultMonth={new Date(2024, 2, 1)}>
						<Calendar.Days />
					</DateRangePicker.Calendar>
				</DateRangePicker.Content>
			</DateRangePicker.Root>
		))
		click(slot('date-range-picker-trigger'))
		const between = ui.getByRole('button', { name: 'Wednesday, March 6, 2024' })
		const outside = ui.getByRole('button', { name: 'Monday, March 11, 2024' })

		expect(between.dataset.state).toBe('inRange')
		expect(between.className).not.toBe(outside.className)
	})
})

describe('styled date input and month parts', () => {
	it('keeps the date input behavior and consumer classes', () => {
		const onValueChange = vi.fn()
		const ui = mount(() => (
			<DateInput.Root onValueChange={onValueChange}>
				<DateInput.Field aria-label='Date' class='consumer-input' />
			</DateInput.Root>
		))
		const input = ui.getByLabelText('Date') as HTMLInputElement

		expect(input.classList.contains('consumer-input')).toBe(true)

		fireEvent.input(input, { target: { value: '2024-03-09' } })
		flush()
		fireEvent.blur(input)
		flush()

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 9))
	})

	it('styles the month picker cells by state', () => {
		const ui = mount(() => (
			<MonthPicker.Root locale='en-US' defaultValue={new Date(2024, 2, 1)}>
				<MonthPicker.Months />
			</MonthPicker.Root>
		))

		expect(ui.getByRole('button', { name: 'Mar' }).dataset.state).toBe('selected')
		expect(ui.getByRole('button', { name: 'Mar' }).className).not.toBe(
			ui.getByRole('button', { name: 'Apr' }).className,
		)
	})

	it('steps the month from the styled chevron buttons', () => {
		const ui = mount(() => (
			<MonthStepper.Root locale='en-US' defaultValue={new Date(2026, 9, 1)}>
				<MonthStepper.Previous />
				<MonthStepper.Label />
				<MonthStepper.Next />
			</MonthStepper.Root>
		))
		const next = ui.getByRole('button', { name: 'Next month' })

		expect(next.querySelector('svg')).not.toBeNull()

		click(next)

		expect(slot('month-stepper-label').textContent).toBe('November 2026')
	})
})
