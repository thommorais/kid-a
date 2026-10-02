import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TimeRange } from './time-range'

const renderRange = (props: React.ComponentProps<typeof TimeRange.Root> = {}) =>
	render(
		<TimeRange.Root {...props}>
			<TimeRange.Start aria-label='Start' />
			<TimeRange.Stop aria-label='Stop' />
			<TimeRange.Duration aria-label='Duration' />
		</TimeRange.Root>,
	)

const start = () => screen.getByLabelText('Start') as HTMLInputElement
const stop = () => screen.getByLabelText('Stop') as HTMLInputElement
const duration = () => screen.getByLabelText('Duration')

describe('TimeRange', () => {
	it('is empty until both times are set', () => {
		renderRange()

		expect(start().value).toBe('')
		expect(duration().textContent).toBe('')

		fireEvent.change(start(), { target: { value: '09:00' } })
		expect(duration().textContent).toBe('')
	})

	it('shows the duration and reports each change', () => {
		const onValueChange = vi.fn()
		renderRange({ onValueChange })

		fireEvent.change(start(), { target: { value: '09:00' } })
		fireEvent.change(stop(), { target: { value: '11:30' } })

		expect(duration().textContent).toBe('2h 30m')
		expect(onValueChange).toHaveBeenLastCalledWith({ start: '09:00', stop: '11:30' })
	})

	it('treats a stop before the start as the next day', () => {
		renderRange({ defaultValue: { start: '22:00', stop: '06:00' } })

		expect(duration().textContent).toBe('8h')
	})

	it('follows a controlled value', () => {
		const { rerender } = render(
			<TimeRange.Root value={{ start: '10:00', stop: '10:45' }}>
				<TimeRange.Duration aria-label='Duration' />
			</TimeRange.Root>,
		)
		expect(duration().textContent).toBe('45m')

		rerender(
			<TimeRange.Root value={{ start: '10:00', stop: '12:00' }}>
				<TimeRange.Duration aria-label='Duration' />
			</TimeRange.Root>,
		)
		expect(duration().textContent).toBe('2h')
	})
})
