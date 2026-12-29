import { act, fireEvent, render, screen } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import { Popover } from './popover'
import { Tooltip } from './tooltip'
import { Dialog } from './dialog'

it('places the panel against the trigger and respects cancelled outside events', () => {
	render(
		<Popover.Root>
			<Popover.Trigger>Show</Popover.Trigger>
			<Popover.Content align='start' sideOffset={6} onInteractOutside={event => event.preventDefault()}>
				Panel
			</Popover.Content>
		</Popover.Root>,
	)
	const trigger = screen.getByText('Show')
	trigger.getBoundingClientRect = () => new DOMRect(25, 40, 90, 10)
	fireEvent.click(trigger)
	const panel = screen.getByRole('dialog')
	expect(panel.dataset.side).toBe('bottom')
	expect(panel.style.top).toBe('56px')
	expect(panel.style.left).toBe('25px')
	fireEvent.pointerDown(document.body, { button: 0 })
	expect(screen.getByText('Panel')).toBe(panel)
})

it('portals nested popovers into the modal and dismisses only the top layer', () => {
	render(
		<Dialog.Root defaultOpen>
			<Dialog.Content>
				<Dialog.Title>Outer</Dialog.Title>
				<Popover.Root>
					<Popover.Trigger>Show</Popover.Trigger>
					<Popover.Content>Inner</Popover.Content>
				</Popover.Root>
			</Dialog.Content>
		</Dialog.Root>,
	)
	fireEvent.click(screen.getByText('Show'))
	expect(screen.getByText('Inner').closest('dialog')).toBeTruthy()
	fireEvent.keyDown(document, { key: 'Escape' })
	expect(screen.queryByText('Inner')).toBeNull()
	expect(screen.getByText('Outer')).toBeTruthy()
})

it('shares the provider delay and skips it when moving to a second tooltip', () => {
	vi.useFakeTimers()
	try {
		render(
			<Tooltip.Provider delayDuration={50} skipDelayDuration={300}>
				{['A', 'B'].map(text => (
					<Tooltip.Root key={text}>
						<Tooltip.Trigger>{text}</Tooltip.Trigger>
						<Tooltip.Content>Hint {text}</Tooltip.Content>
					</Tooltip.Root>
				))}
			</Tooltip.Provider>,
		)
		fireEvent.pointerEnter(screen.getByText('A'), { pointerType: 'mouse' })
		act(() => vi.advanceTimersByTime(49))
		expect(screen.queryByRole('tooltip')).toBeNull()
		act(() => vi.advanceTimersByTime(1))
		expect(screen.getByRole('tooltip').textContent).toBe('Hint A')
		fireEvent.pointerLeave(screen.getByText('A'))
		fireEvent.pointerEnter(screen.getByText('B'), { pointerType: 'mouse' })
		expect(screen.getByRole('tooltip').textContent).toBe('Hint B')
	} finally {
		vi.useRealTimers()
	}
})

it('isolates modal popovers and restores existing page state when closed', () => {
	const { container } = render(
		<Popover.Root modal>
			<Popover.Trigger>Open modal</Popover.Trigger>
			<Popover.Content>
				<Popover.Close>Done</Popover.Close>
			</Popover.Content>
		</Popover.Root>,
	)
	const trigger = screen.getByText('Open modal')
	trigger.focus()
	fireEvent.click(trigger)
	expect(container.hasAttribute('inert')).toBe(true)
	expect(document.body.style.overflow).toBe('hidden')
	fireEvent.click(screen.getByText('Done'))
	expect(container.hasAttribute('inert')).toBe(false)
	expect(document.body.style.overflow).toBe('')
	expect(document.activeElement).toBe(trigger)
})
