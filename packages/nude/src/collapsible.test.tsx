import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Collapsible } from './collapsible'

vi.mock('animejs', () => ({ animate: vi.fn() }))

const renderCollapsible = (defaultOpen = false) =>
	render(
		<Collapsible.Root defaultOpen={defaultOpen}>
			<Collapsible.Trigger>Toggle</Collapsible.Trigger>
			<Collapsible.Content>Hidden body</Collapsible.Content>
		</Collapsible.Root>,
	)

describe('Collapsible', () => {
	it('is closed by default', () => {
		renderCollapsible()

		expect(screen.queryByText('Hidden body')).toBeNull()
		expect(screen.getByRole('button', { name: 'Toggle' }).getAttribute('aria-expanded')).toBe('false')
	})

	it('opens and closes on click', () => {
		renderCollapsible()
		const trigger = screen.getByRole('button', { name: 'Toggle' })

		fireEvent.click(trigger)
		expect(screen.getByText('Hidden body')).toBeTruthy()
		expect(trigger.getAttribute('aria-expanded')).toBe('true')

		fireEvent.click(trigger)
		expect(screen.queryByText('Hidden body')).toBeNull()
	})

	it('respects defaultOpen', () => {
		renderCollapsible(true)

		expect(screen.getByText('Hidden body')).toBeTruthy()
	})
})

it('keeps exiting content inert until its animation settles', async () => {
	renderCollapsible(true)
	const trigger = screen.getByRole('button')
	const content = screen.getByText('Hidden body')
	expect(trigger.getAttribute('aria-controls')).toBe(content.id)
	let resolve!: () => void
	const promise = new Promise<void>(finish => {
		resolve = finish
	})
	content.getAnimations = () => [{ finished: promise, playState: 'running', playbackRate: 1 } as unknown as Animation]
	fireEvent.click(trigger)
	await act(async () => {
		await new Promise(requestAnimationFrame)
	})
	expect(screen.getByText('Hidden body').dataset.state).toBe('closed')
	expect(content.hasAttribute('inert')).toBe(true)
	await act(async () => resolve())
	expect(screen.queryByText('Hidden body')).toBeNull()
})

it('supports controlled state, forceMount and cancellation on a slotted trigger', () => {
	const change = vi.fn()
	render(
		<Collapsible.Root open={false} onOpenChange={change}>
			<Collapsible.Trigger asChild>
				<button onClick={event => event.preventDefault()}>Cancel</button>
			</Collapsible.Trigger>
			<Collapsible.Trigger>Open</Collapsible.Trigger>
			<Collapsible.Content forceMount>Body</Collapsible.Content>
		</Collapsible.Root>,
	)
	fireEvent.click(screen.getByText('Cancel'))
	expect(change).not.toHaveBeenCalled()
	fireEvent.click(screen.getByText('Open'))
	expect(change).toHaveBeenCalledExactlyOnceWith(true)
	expect(screen.getByText('Body').dataset.state).toBe('closed')
})

it('returns focus to the trigger when closed with focus inside', () => {
	const view = (open: boolean) => (
		<Collapsible.Root open={open}>
			<Collapsible.Trigger>Toggle</Collapsible.Trigger>
			<Collapsible.Content>
				<input />
			</Collapsible.Content>
		</Collapsible.Root>
	)
	const { rerender } = render(view(true))
	screen.getByRole('textbox').focus()
	rerender(view(false))
	expect(document.activeElement).toBe(screen.getByRole('button'))
})
