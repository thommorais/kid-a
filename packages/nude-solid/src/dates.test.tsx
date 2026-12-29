import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Calendar, type CalendarContextValue, type CalendarProps } from './calendar.jsx'
import { DateInput, type DateInputProps } from './date-input.jsx'
import { DatePicker, type DatePickerContextValue, type DatePickerProps } from './date-picker.jsx'
import { DateRangePicker, type DateRangePickerProps } from './date-range-picker.jsx'
import { MonthPicker, type MonthPickerProps } from './month-picker.jsx'
import { MonthStepper, type MonthStepperProps } from './month-stepper.jsx'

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
	vi.useRealTimers()
})

const MonthCalendar = () => (
	<Calendar.Frame>
		<Calendar.Header>
			<Calendar.Heading />
			<Calendar.Previous />
			<Calendar.Next />
		</Calendar.Header>
		<Calendar.Weekdays />
		<Calendar.Days />
		<Calendar.Months />
		<Calendar.Years />
	</Calendar.Frame>
)

describe('Calendar', () => {
	const mountCalendar = (props: CalendarProps = {}) =>
		mount(() => (
			<Calendar.Root locale='en-US' weekStartsOn={1} defaultMonth={new Date(2024, 2, 1)} {...props}>
				<MonthCalendar />
			</Calendar.Root>
		))
	const heading = () => slot<HTMLButtonElement>('calendar-heading')
	const dayButtons = () => document.querySelectorAll('[data-slot=calendar-days] button')

	it('shows six weeks of the default month starting on the given weekday', () => {
		const ui = mountCalendar()

		expect(heading().textContent).toBe('March 2024')
		expect(slot('calendar-weekdays').firstElementChild?.textContent).toBe('Mon')
		expect(dayButtons()).toHaveLength(42)
		expect(dayButtons()[0]?.getAttribute('aria-label')).toBe('Monday, February 26, 2024')
		expect(ui.getByRole('button', { name: 'Monday, February 26, 2024' }).dataset.outside).toBe('true')
		expect(ui.getByRole('button', { name: 'Friday, March 1, 2024' }).dataset.outside).toBe('false')
	})

	it('selects a day and reports it', () => {
		const onValueChange = vi.fn()
		const ui = mountCalendar({ onValueChange })

		click(ui.getByRole('button', { name: 'Friday, March 15, 2024' }))

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 15))
		expect(ui.getByRole('button', { name: 'Friday, March 15, 2024' }).getAttribute('aria-pressed')).toBe('true')
	})

	it('moves to the month of a selected day from another month', () => {
		const ui = mountCalendar()

		click(ui.getByRole('button', { name: 'Monday, February 26, 2024' }))

		expect(heading().textContent).toBe('February 2024')
		expect(ui.getByRole('button', { name: 'Monday, February 26, 2024' }).getAttribute('aria-pressed')).toBe('true')
	})

	it('keeps the controlled value until the parent changes it', () => {
		const onValueChange = vi.fn()
		const [value, setValue] = createSignal(new Date(2024, 2, 4))
		const ui = mount(() => (
			<Calendar.Root locale='en-US' defaultMonth={new Date(2024, 2, 1)} value={value()} onValueChange={onValueChange}>
				<MonthCalendar />
			</Calendar.Root>
		))

		click(ui.getByRole('button', { name: 'Friday, March 15, 2024' }))

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 15))
		expect(ui.getByRole('button', { name: 'Friday, March 15, 2024' }).getAttribute('aria-pressed')).toBe('false')
		expect(ui.getByRole('button', { name: 'Monday, March 4, 2024' }).getAttribute('aria-pressed')).toBe('true')

		setValue(new Date(2024, 2, 15))
		flush()

		expect(ui.getByRole('button', { name: 'Friday, March 15, 2024' }).getAttribute('aria-pressed')).toBe('true')
	})

	it('pages by month, by year and by twelve years depending on the view', () => {
		const ui = mountCalendar()

		click(ui.getByRole('button', { name: 'Next' }))
		expect(heading().textContent).toBe('April 2024')
		click(ui.getByRole('button', { name: 'Previous' }))
		click(ui.getByRole('button', { name: 'Previous' }))
		expect(heading().textContent).toBe('February 2024')

		click(heading())
		click(ui.getByRole('button', { name: 'Next' }))
		expect(heading().textContent).toBe('2025')

		click(heading())
		expect(heading().textContent).toBe('2016 – 2027')
		click(ui.getByRole('button', { name: 'Next' }))
		expect(heading().textContent).toBe('2028 – 2039')
	})

	it('pages once per call even when two calls land in the same tick', () => {
		const ui = mountCalendar()

		fireEvent.click(ui.getByRole('button', { name: 'Next' }))
		fireEvent.click(ui.getByRole('button', { name: 'Next' }))
		flush()

		expect(heading().textContent).toBe('May 2024')
	})

	it('zooms out from the heading and back in by picking a year and a month', () => {
		const ui = mountCalendar()

		click(heading())
		expect(document.querySelector('[data-slot=calendar-days]')).toBeNull()
		expect(document.querySelectorAll('[data-slot=calendar-months] button')).toHaveLength(12)

		click(heading())
		expect(heading().disabled).toBe(true)
		expect(document.querySelectorAll('[data-slot=calendar-years] button')).toHaveLength(12)

		click(ui.getByRole('button', { name: '2021' }))
		expect(heading().textContent).toBe('2021')

		click(ui.getByRole('button', { name: 'Jul' }))
		expect(heading().textContent).toBe('July 2021')
		expect(document.querySelector('[data-slot=calendar-weekdays]')).not.toBeNull()
	})

	it('marks today once mounted', () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date(2024, 2, 20, 12))
		const ui = mountCalendar()
		flush()

		expect(ui.getByRole('button', { name: 'Wednesday, March 20, 2024' }).getAttribute('aria-current')).toBe('date')
		expect(ui.getByRole('button', { name: 'Thursday, March 21, 2024' }).hasAttribute('aria-current')).toBe(false)
	})

	it('renders injected state and calls injected actions', () => {
		const context: CalendarContextValue = {
			state: { selected: new Date(2030, 0, 10), month: new Date(2030, 0, 1), view: 'days' },
			actions: { select: vi.fn(), showMonth: vi.fn(), showView: vi.fn(), previous: vi.fn(), next: vi.fn() },
			meta: { locale: 'en-US', weekStartsOn: 0 },
		}
		const ui = mount(() => (
			<Calendar.Provider {...context}>
				<MonthCalendar />
			</Calendar.Provider>
		))

		expect(heading().textContent).toBe('January 2030')
		expect(ui.getByRole('button', { name: 'Thursday, January 10, 2030' }).getAttribute('aria-pressed')).toBe('true')

		click(ui.getByRole('button', { name: 'Friday, January 11, 2030' }))
		click(ui.getByRole('button', { name: 'Next' }))
		click(heading())

		expect(context.actions.select).toHaveBeenCalledWith(new Date(2030, 0, 11))
		expect(context.actions.next).toHaveBeenCalled()
		expect(context.actions.showView).toHaveBeenCalledWith('months')
	})

	it('rejects parts rendered outside a provider', () => {
		expect(() => mount(() => <Calendar.Days />)).toThrow('Calendar.Provider')
	})
})

describe('DatePicker', () => {
	const Parts = () => (
		<>
			<DatePicker.Trigger>
				<DatePicker.Value placeholder='First run' />
			</DatePicker.Trigger>
			<DatePicker.Content>
				<DatePicker.Title>First run</DatePicker.Title>
				<DatePicker.Calendar defaultMonth={new Date(2024, 2, 1)}>
					<Calendar.Days />
				</DatePicker.Calendar>
			</DatePicker.Content>
		</>
	)
	const mountPicker = (props: DatePickerProps = {}) =>
		mount(() => (
			<DatePicker.Root locale='en-US' {...props}>
				<Parts />
			</DatePicker.Root>
		))
	const trigger = () => slot<HTMLButtonElement>('date-picker-trigger')
	const value = () => slot('date-picker-value')
	const drawer = () => slot<HTMLDialogElement>('drawer-content')

	it('shows the placeholder and keeps the drawer closed', () => {
		mountPicker()

		expect(value().textContent).toBe('First run')
		expect(value().dataset.placeholder).toBe('true')
		expect(drawer().open).toBe(false)
		expect(trigger().getAttribute('aria-expanded')).toBe('false')
	})

	it('opens the drawer from the trigger, labelled by its title', () => {
		const ui = mountPicker()

		click(trigger())

		expect(drawer().open).toBe(true)
		expect(ui.getByRole('dialog', { name: 'First run' })).toBe(drawer())
		expect(trigger().getAttribute('aria-controls')).toBe(drawer().id)
	})

	it('selects a day, reports it, shows it and closes', () => {
		const onValueChange = vi.fn()
		const ui = mountPicker({ onValueChange })

		click(trigger())
		click(ui.getByRole('button', { name: 'Friday, March 15, 2024' }))

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 15))
		expect(value().textContent).toBe('Mar 15, 2024')
		expect(value().dataset.placeholder).toBe('false')
		expect(trigger().getAttribute('aria-expanded')).toBe('false')
	})

	it('reopens on the starting month after the user paged away', () => {
		const ui = mount(() => (
			<DatePicker.Root locale='en-US'>
				<DatePicker.Trigger>Pick</DatePicker.Trigger>
				<DatePicker.Content>
					<DatePicker.Title>First run</DatePicker.Title>
					<DatePicker.Calendar defaultMonth={new Date(2024, 2, 1)}>
						<Calendar.Heading />
						<Calendar.Next />
						<Calendar.Days />
					</DatePicker.Calendar>
				</DatePicker.Content>
			</DatePicker.Root>
		))

		click(trigger())
		click(ui.getByRole('button', { name: 'Next' }))
		expect(slot('calendar-heading').textContent).toBe('April 2024')

		fireEvent(drawer(), new Event('cancel', { cancelable: true }))
		flush()
		click(trigger())

		expect(slot('calendar-heading').textContent).toBe('March 2024')
	})

	it('formats the value with the given options', () => {
		mount(() => (
			<DatePicker.Root locale='en-US' defaultValue={new Date(2024, 2, 15)}>
				<DatePicker.Trigger>
					<DatePicker.Value format={{ day: 'numeric', month: 'long' }} />
				</DatePicker.Trigger>
			</DatePicker.Root>
		))

		expect(value().textContent).toBe('March 15')
	})

	it('renders injected state and calls injected actions', () => {
		const context: DatePickerContextValue = {
			state: { value: new Date(2024, 2, 4), open: true },
			actions: { select: vi.fn(), setOpen: vi.fn() },
			meta: { locale: 'en-US' },
		}
		const ui = mount(() => (
			<DatePicker.Provider {...context}>
				<Parts />
			</DatePicker.Provider>
		))

		expect(value().textContent).toBe('Mar 4, 2024')
		expect(ui.getByRole('button', { name: 'Monday, March 4, 2024' }).getAttribute('aria-pressed')).toBe('true')

		click(ui.getByRole('button', { name: 'Friday, March 15, 2024' }))

		expect(context.actions.select).toHaveBeenCalledWith(new Date(2024, 2, 15))
	})

	it('rejects parts rendered outside a provider', () => {
		expect(() => mount(() => <DatePicker.Value />)).toThrow('DatePicker.Provider')
	})
})

describe('DateRangePicker', () => {
	const mountPicker = (props: DateRangePickerProps = {}) =>
		mount(() => (
			<DateRangePicker.Root locale='en-US' {...props}>
				<DateRangePicker.Trigger>
					<DateRangePicker.Value placeholder='Pick a period' />
				</DateRangePicker.Trigger>
				<DateRangePicker.Content>
					<DateRangePicker.Title>Period</DateRangePicker.Title>
					<DateRangePicker.Calendar defaultMonth={new Date(2024, 2, 1)}>
						<Calendar.Days />
					</DateRangePicker.Calendar>
				</DateRangePicker.Content>
			</DateRangePicker.Root>
		))
	const trigger = () => slot<HTMLButtonElement>('date-range-picker-trigger')
	const value = () => slot('date-range-picker-value')
	const march = { five: 'Tuesday, March 5, 2024', ten: 'Sunday, March 10, 2024', fifteen: 'Friday, March 15, 2024' }

	it('shows the placeholder and keeps the drawer closed', () => {
		mountPicker()

		expect(value().textContent).toBe('Pick a period')
		expect(slot<HTMLDialogElement>('drawer-content').open).toBe(false)
	})

	it('needs two clicks, then reports the range, shows it and closes', () => {
		const onValueChange = vi.fn()
		const ui = mountPicker({ onValueChange })

		click(trigger())
		click(ui.getByRole('button', { name: march.five }))

		expect(onValueChange).not.toHaveBeenCalled()
		expect(trigger().getAttribute('aria-expanded')).toBe('true')

		click(ui.getByRole('button', { name: march.fifteen }))

		expect(onValueChange).toHaveBeenCalledWith({ from: new Date(2024, 2, 5), to: new Date(2024, 2, 15) })
		expect(value().textContent).toContain('15, 2024')
		expect(trigger().getAttribute('aria-expanded')).toBe('false')
	})

	it('orders the range when the second click is earlier', () => {
		const onValueChange = vi.fn()
		const ui = mountPicker({ onValueChange })

		click(trigger())
		click(ui.getByRole('button', { name: march.fifteen }))
		click(ui.getByRole('button', { name: march.five }))

		expect(onValueChange).toHaveBeenCalledWith({ from: new Date(2024, 2, 5), to: new Date(2024, 2, 15) })
	})

	it('marks the edges and the days between while a range is shown', () => {
		const ui = mountPicker({ defaultValue: { from: new Date(2024, 2, 5), to: new Date(2024, 2, 15) } })

		click(trigger())

		expect(ui.getByRole('button', { name: march.five }).getAttribute('aria-pressed')).toBe('true')
		expect(ui.getByRole('button', { name: march.fifteen }).getAttribute('aria-pressed')).toBe('true')
		expect(ui.getByRole('button', { name: march.ten }).getAttribute('aria-pressed')).toBe('false')
		expect(ui.getByRole('button', { name: march.ten }).dataset.state).toBe('inRange')
		expect(ui.getByRole('button', { name: 'Wednesday, March 20, 2024' }).dataset.state).not.toBe('inRange')
	})

	it('drops a half-picked range when the drawer closes', () => {
		const onValueChange = vi.fn()
		const ui = mountPicker({ onValueChange })

		click(trigger())
		click(ui.getByRole('button', { name: march.five }))
		fireEvent(slot('drawer-content'), new Event('cancel', { cancelable: true }))
		flush()
		click(trigger())

		expect(ui.getByRole('button', { name: march.five }).getAttribute('aria-pressed')).toBe('false')

		click(ui.getByRole('button', { name: march.fifteen }))

		expect(onValueChange).not.toHaveBeenCalled()
		expect(trigger().getAttribute('aria-expanded')).toBe('true')
	})

	it('shows only the first end while the second is pending', () => {
		const ui = mountPicker({ defaultValue: { from: new Date(2024, 2, 5), to: new Date(2024, 2, 15) } })

		click(trigger())
		click(ui.getByRole('button', { name: 'Monday, March 18, 2024' }))

		expect(ui.getByRole('button', { name: 'Monday, March 18, 2024' }).getAttribute('aria-pressed')).toBe('true')
		expect(ui.getByRole('button', { name: march.five }).getAttribute('aria-pressed')).toBe('false')
		expect(ui.getByRole('button', { name: march.ten }).dataset.state).not.toBe('inRange')
	})
})

describe('DateInput', () => {
	const mountInput = (props: DateInputProps = {}) =>
		mount(() => (
			<DateInput.Root {...props}>
				<DateInput.Field aria-label='Date' />
			</DateInput.Root>
		))
	const type = (input: HTMLInputElement, text: string) => {
		fireEvent.input(input, { target: { value: text } })
		flush()
	}
	const blur = (input: HTMLInputElement) => {
		fireEvent.blur(input)
		flush()
	}

	it('clears a stale edit and its validation error when the parent resets the date', () => {
		const onValueChange = vi.fn()
		const [value, setValue] = createSignal<Date | null>(new Date(2024, 0, 15))
		const ui = mount(() => (
			<DateInput.Root value={value()} onValueChange={onValueChange}>
				<DateInput.Field />
			</DateInput.Root>
		))
		const input = ui.getByRole('textbox') as HTMLInputElement

		type(input, 'invalid')
		blur(input)
		expect(input.getAttribute('aria-invalid')).toBe('true')

		setValue(null)
		flush()
		expect(input.value).toBe('')
		expect(input.hasAttribute('aria-invalid')).toBe(false)
		blur(input)
		expect(onValueChange).not.toHaveBeenCalled()

		setValue(new Date(2024, 1, 20))
		flush()
		expect(input.value).toBe('02/20/2024')
	})

	it('shows the locale placeholder', () => {
		const ui = mountInput({ locale: 'pt-BR' })

		expect(ui.getByLabelText('Date').getAttribute('placeholder')).toBe('dd/mm/yyyy')
	})

	it('commits a valid date on blur and normalizes the text', () => {
		const onValueChange = vi.fn()
		const ui = mountInput({ onValueChange })
		const input = ui.getByLabelText('Date') as HTMLInputElement

		type(input, '1-5-2024')
		blur(input)

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 0, 5))
		expect(input.value).toBe('01/05/2024')
		expect(input.getAttribute('aria-invalid')).toBeNull()
	})

	it('commits on Enter', () => {
		const onValueChange = vi.fn()
		const ui = mountInput({ onValueChange })
		const input = ui.getByLabelText('Date') as HTMLInputElement

		type(input, '2024-03-09')
		fireEvent.keyDown(input, { key: 'Enter' })
		flush()

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 9))
	})

	it('marks invalid text and does not commit, then clears on typing', () => {
		const onValueChange = vi.fn()
		const ui = mountInput({ onValueChange })
		const input = ui.getByLabelText('Date') as HTMLInputElement

		type(input, '99/99/2024')
		blur(input)

		expect(input.getAttribute('aria-invalid')).toBe('true')
		expect(onValueChange).not.toHaveBeenCalled()

		type(input, '01/01/2024')
		expect(input.getAttribute('aria-invalid')).toBeNull()
	})

	it('clears the date when the text is emptied', () => {
		const onValueChange = vi.fn()
		const ui = mountInput({ defaultValue: new Date(2024, 0, 15), onValueChange })
		const input = ui.getByLabelText('Date') as HTMLInputElement
		expect(input.value).toBe('01/15/2024')

		type(input, '')
		blur(input)

		expect(onValueChange).toHaveBeenCalledWith(null)
	})
})

describe('MonthPicker', () => {
	const mountPicker = (props: MonthPickerProps = {}) =>
		mount(() => (
			<MonthPicker.Root locale='en-US' defaultMonth={new Date(2024, 5, 1)} {...props}>
				<MonthPicker.Frame>
					<MonthPicker.Header>
						<MonthPicker.Heading />
						<MonthPicker.Previous />
						<MonthPicker.Next />
					</MonthPicker.Header>
					<MonthPicker.Months />
					<MonthPicker.Years />
				</MonthPicker.Frame>
			</MonthPicker.Root>
		))
	const heading = () => slot('calendar-heading')

	it('starts on the months of the given year and never shows days', () => {
		const ui = mountPicker()

		expect(heading().textContent).toBe('2024')
		expect(ui.getByRole('button', { name: 'Jan' }).getAttribute('aria-pressed')).toBe('false')
		expect(document.querySelector('[data-slot=calendar-days]')).toBeNull()
	})

	it('selects a month and reports the first of it', () => {
		const onValueChange = vi.fn()
		const ui = mountPicker({ onValueChange })

		click(ui.getByRole('button', { name: 'Mar' }))

		expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 2, 1))
		expect(ui.getByRole('button', { name: 'Mar' }).getAttribute('aria-pressed')).toBe('true')
		expect(heading().textContent).toBe('2024')
	})

	it('marks the default value', () => {
		const ui = mountPicker({ defaultValue: new Date(2024, 8, 17) })

		expect(ui.getByRole('button', { name: 'Sep' }).getAttribute('aria-pressed')).toBe('true')
	})

	it('pages by year with the arrows', () => {
		const ui = mountPicker()

		click(ui.getByRole('button', { name: 'Next' }))
		expect(heading().textContent).toBe('2025')

		click(ui.getByRole('button', { name: 'Previous' }))
		click(ui.getByRole('button', { name: 'Previous' }))
		expect(heading().textContent).toBe('2023')
	})

	it('picks a year from the years view without choosing a month', () => {
		const onValueChange = vi.fn()
		const ui = mountPicker({ onValueChange })

		click(heading())
		click(ui.getByRole('button', { name: '2020' }))

		expect(heading().textContent).toBe('2020')
		expect(ui.getByRole('button', { name: 'Mar' })).toBeTruthy()
		expect(onValueChange).not.toHaveBeenCalled()
	})
})

describe('MonthStepper', () => {
	const mountStepper = (props: MonthStepperProps = {}) =>
		mount(() => (
			<MonthStepper.Root defaultValue={new Date(2026, 9, 15)} {...props}>
				<MonthStepper.Previous />
				<MonthStepper.Label />
				<MonthStepper.Next />
			</MonthStepper.Root>
		))

	it('shows the month in the given locale', () => {
		const ui = mountStepper()
		expect(ui.getByText('October 2026')).toBeTruthy()
	})

	it('localizes the label', () => {
		const ui = mountStepper({ locale: 'pt-BR' })
		expect(ui.getByText('outubro de 2026')).toBeTruthy()
	})

	it('steps forward and back and reports the first of the month', () => {
		const onValueChange = vi.fn()
		const ui = mountStepper({ onValueChange })

		click(ui.getByRole('button', { name: 'Next month' }))
		expect(ui.getByText('November 2026')).toBeTruthy()
		expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 10, 1))

		click(ui.getByRole('button', { name: 'Previous month' }))
		click(ui.getByRole('button', { name: 'Previous month' }))
		expect(ui.getByText('September 2026')).toBeTruthy()
	})

	it('rolls over the year', () => {
		const ui = mountStepper({ defaultValue: new Date(2026, 11, 3) })

		click(ui.getByRole('button', { name: 'Next month' }))

		expect(ui.getByText('January 2027')).toBeTruthy()
	})

	it('follows a controlled value', () => {
		const [value, setValue] = createSignal(new Date(2026, 0, 20))
		const ui = mount(() => (
			<MonthStepper.Root value={value()}>
				<MonthStepper.Label />
			</MonthStepper.Root>
		))
		expect(ui.getByText('January 2026')).toBeTruthy()

		setValue(new Date(2026, 5, 2))
		flush()

		expect(ui.getByText('June 2026')).toBeTruthy()
	})
})
