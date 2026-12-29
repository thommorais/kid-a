import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Dialog } from './dialog'
import { Sheet } from './sheet'
import { AlertDialog } from './alert-dialog'

it('uses a native modal, labels the panel and restores focus after cancel', () => {
	render(
		<Dialog.Root>
			<Dialog.Trigger asChild>
				<button>Open</button>
			</Dialog.Trigger>
			<Dialog.Content>
				<Dialog.Title>Settings</Dialog.Title>
				<Dialog.Description>Preferences</Dialog.Description>
				<Dialog.Close>Close</Dialog.Close>
			</Dialog.Content>
		</Dialog.Root>,
	)
	const trigger = screen.getByText('Open')
	trigger.focus()
	fireEvent.click(trigger)
	const panel = screen.getByRole('dialog', { name: 'Settings' })
	const host = panel.closest('dialog')!
	expect(host.open).toBe(true)
	expect(panel.getAttribute('aria-describedby')).toBe(screen.getByText('Preferences').id)
	expect(document.activeElement).toBe(screen.getByText('Close'))
	fireEvent(host, new Event('cancel', { cancelable: true }))
	expect(screen.queryByRole('dialog')).toBeNull()
	expect(document.activeElement).toBe(trigger)
})

it('respects controlled dismissal, outside prevention, and nonmodal sheet slots', () => {
	const change = vi.fn()
	render(
		<Sheet.Root open modal={false} onOpenChange={change}>
			<Sheet.Content side='left' onInteractOutside={event => event.preventDefault()}>
				<Sheet.Title>Tools</Sheet.Title>
			</Sheet.Content>
		</Sheet.Root>,
	)
	const panel = screen.getByRole('dialog')
	expect(panel.dataset.side).toBe('left')
	expect(panel.closest('dialog')?.open).toBe(true)
	expect(document.querySelector('[data-slot=sheet-overlay]')).toBeNull()
	fireEvent.pointerDown(document.body, { button: 0 })
	expect(change).not.toHaveBeenCalled()
	fireEvent.keyDown(panel, { key: 'Escape' })
	expect(change).toHaveBeenCalledExactlyOnceWith(false)
	expect(panel.closest('dialog')?.open).toBe(true)
})

it('keeps force-mounted content closed and honors Escape and overlay cancellation', () => {
	render(
		<Dialog.Root>
			<Dialog.Trigger>Open</Dialog.Trigger>
			<Dialog.Content
				forceMount
				onEscapeKeyDown={e => e.preventDefault()}
				onPointerDownOutside={e => e.preventDefault()}
			>
				<Dialog.Title>Preview</Dialog.Title>
			</Dialog.Content>
		</Dialog.Root>,
	)
	const host = screen.getByText('Preview').closest('dialog')!
	expect(host.open).toBe(false)
	fireEvent.click(screen.getByText('Open'))
	fireEvent.keyDown(document, { key: 'Escape' })
	fireEvent.pointerDown(document.querySelector('[data-slot=dialog-overlay]')!, { button: 0 })
	expect(host.open).toBe(true)
})

it('focuses Cancel first and ignores outside presses in alerts', () => {
	render(
		<AlertDialog.Root defaultOpen>
			<AlertDialog.Content>
				<AlertDialog.Title>Delete?</AlertDialog.Title>
				<AlertDialog.Action>Delete</AlertDialog.Action>
				<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			</AlertDialog.Content>
		</AlertDialog.Root>,
	)
	expect(document.activeElement).toBe(screen.getByText('Cancel'))
	fireEvent.pointerDown(document.querySelector('[data-slot=alert-dialog-overlay]')!, { button: 0 })
	expect(screen.getByRole('alertdialog').closest('dialog')?.open).toBe(true)
})
