import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { flush } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Toaster, type ToasterProps } from './toast.jsx'
import { createToastStore, type ToastStore } from './toast-store.js'

let disposers: (() => void)[] = []
let store: ToastStore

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

const toaster = (props: Omit<ToasterProps, 'store'> = {}) => mount(() => <Toaster store={store} {...props} />)

const settle = (ms = 0) => {
	flush()
	vi.advanceTimersByTime(ms)
	flush()
}

const items = (host: HTMLElement | Document = document) => [
	...host.querySelectorAll<HTMLLIElement>('[data-slot=toast-item]'),
]

beforeEach(() => {
	vi.useFakeTimers()
	store = createToastStore()
})

afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
	vi.useRealTimers()
})

describe('Toaster', () => {
	it('announces toasts in a polite live region', () => {
		const ui = toaster()
		store.toast('Report saved', { description: 'Added to your list.' })
		settle()
		const region = ui.getByRole('region')
		expect(region.getAttribute('aria-live')).toBe('polite')
		expect(region.getAttribute('aria-label')).toBe('Notifications alt+T')
		expect(ui.getByText('Report saved')).toBeTruthy()
		expect(ui.getByText('Added to your list.')).toBeTruthy()
	})

	it('shows toasts created before it mounted', () => {
		store.toast('Early')
		const ui = toaster()
		settle()
		expect(ui.getByText('Early')).toBeTruthy()
	})

	it('closes a toast after its duration and reports the auto close', () => {
		const onAutoClose = vi.fn()
		toaster()
		store.toast('Short', { duration: 1000, onAutoClose })
		settle(999)
		expect(onAutoClose).not.toHaveBeenCalled()
		settle(1)
		expect(onAutoClose).toHaveBeenCalledOnce()
		expect(items()[0]?.dataset.removed).toBe('true')
		settle(200)
		expect(items()).toHaveLength(0)
		expect(store.getToasts()).toEqual([])
	})

	it('keeps a loading toast until it changes type', () => {
		toaster()
		const id = store.loading('Exporting')
		settle(60_000)
		expect(items()).toHaveLength(1)
		store.success('Exported', { id, duration: 1000 })
		settle(1200)
		expect(items()).toHaveLength(0)
	})

	it('pauses the timer while the pointer is over the toasts', () => {
		toaster()
		store.toast('Hover me', { duration: 1000 })
		settle(16)
		const list = document.querySelector<HTMLOListElement>('[data-slot=toast-list]')!
		fireEvent.mouseEnter(list)
		flush()
		settle(5000)
		expect(items()[0]?.dataset.removed).toBe('false')
		fireEvent.mouseLeave(list)
		flush()
		settle(1000)
		expect(items()[0]?.dataset.removed).toBe('true')
	})

	it('pauses the timer while the document is hidden', () => {
		toaster()
		store.toast('Background', { duration: 1000 })
		settle(16)
		vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
		document.dispatchEvent(new Event('visibilitychange'))
		flush()
		settle(5000)
		expect(items()[0]?.dataset.removed).toBe('false')
	})

	it('runs the action and closes the toast', () => {
		const onClick = vi.fn()
		const ui = toaster()
		store.toast('Removed scene', { action: { label: 'Undo', onClick } })
		settle()
		fireEvent.click(ui.getByRole('button', { name: 'Undo' }))
		flush()
		expect(onClick).toHaveBeenCalledOnce()
		expect(items()[0]?.dataset.removed).toBe('true')
	})

	it('keeps the toast when the action prevents default', () => {
		const ui = toaster()
		store.toast('Keep', { action: { label: 'Stay', onClick: event => event.preventDefault() } })
		settle()
		fireEvent.click(ui.getByRole('button', { name: 'Stay' }))
		flush()
		expect(items()[0]?.dataset.removed).toBe('false')
	})

	it('runs cancel and closes the toast', () => {
		const onClick = vi.fn()
		const ui = toaster()
		store.toast('Delete scene?', { cancel: { label: 'Keep', onClick } })
		settle()
		fireEvent.click(ui.getByRole('button', { name: 'Keep' }))
		flush()
		expect(onClick).toHaveBeenCalledOnce()
		expect(items()[0]?.dataset.removed).toBe('true')
	})

	it('closes with the close button and reports the dismissal', () => {
		const onDismiss = vi.fn()
		const ui = toaster({ closeButton: true })
		store.toast('Closable', { onDismiss })
		settle()
		fireEvent.click(ui.getByRole('button', { name: 'Close toast' }))
		flush()
		expect(onDismiss).toHaveBeenCalledOnce()
		settle(200)
		expect(items()).toHaveLength(0)
	})

	it('reports the dismissal when the store dismisses the toast', () => {
		const onDismiss = vi.fn()
		toaster()
		const id = store.toast('Gone soon', { onDismiss })
		settle()
		store.dismiss(id)
		flush()
		expect(onDismiss).toHaveBeenCalledOnce()
		settle(200)
		expect(items()).toHaveLength(0)
	})

	it('updates a toast in place when the same id is shown again', () => {
		toaster()
		const id = store.loading('Uploading')
		settle()
		const before = items()[0]
		store.success('Uploaded', { id })
		flush()
		expect(items()).toHaveLength(1)
		expect(items()[0]).toBe(before)
		expect(before?.dataset.type).toBe('success')
		expect(before?.textContent).toContain('Uploaded')
	})

	it('puts the newest toast in front and hides those past the visible limit', () => {
		toaster({ visibleToasts: 2 })
		store.toast('First')
		store.toast('Second')
		store.toast('Third')
		settle()
		expect(items().map(item => item.textContent)).toEqual(['Third', 'Second', 'First'])
		expect(items().map(item => item.dataset.front)).toEqual(['true', 'false', 'false'])
		expect(items().map(item => item.dataset.visible)).toEqual(['true', 'true', 'false'])
	})

	it('shows only the toasts for its own toaster id', () => {
		toaster()
		toaster({ id: 'side' })
		store.toast('Main')
		store.toast('Side', { toasterId: 'side' })
		settle()
		const lists = [...document.querySelectorAll('[data-slot=toast-list]')]
		expect(lists.map(list => list.textContent)).toEqual(['Main', 'Side'])
	})

	it('groups toasts by their own position', () => {
		toaster({ position: 'bottom-right' })
		store.toast('Corner')
		store.toast('Top', { position: 'top-center' })
		settle()
		const lists = [...document.querySelectorAll<HTMLElement>('[data-slot=toast-list]')]
		expect(lists.map(list => [list.dataset.yPosition, list.dataset.xPosition, list.textContent])).toEqual([
			['bottom', 'right', 'Corner'],
			['top', 'center', 'Top'],
		])
	})

	it('expands on the hotkey and collapses on Escape', () => {
		toaster()
		store.toast('One')
		store.toast('Two')
		settle()
		fireEvent.keyDown(document, { code: 'KeyT', altKey: true })
		flush()
		expect(items().every(item => item.dataset.expanded === 'true')).toBe(true)
		const list = document.querySelector<HTMLOListElement>('[data-slot=toast-list]')!
		expect(document.activeElement).toBe(list)
		fireEvent.keyDown(document, { code: 'Escape' })
		flush()
		expect(items().every(item => item.dataset.expanded === 'false')).toBe(true)
	})

	it('renders the icon for the toast type', () => {
		const ui = toaster({ icons: { success: () => <svg aria-label='done' /> } })
		store.success('Paid')
		settle()
		expect(ui.getByLabelText('done')).toBeTruthy()
	})

	it('renders a custom toast with its id', () => {
		const ui = toaster()
		store.custom(id => <p>Custom {String(id)}</p>, { id: 'mine' })
		settle()
		expect(ui.getByText('Custom mine')).toBeTruthy()
		expect(items()[0]?.dataset.styled).toBe('false')
	})

	it('applies toast options classes by slot and type', () => {
		toaster({ toastOptions: { classes: { toast: 'card', title: 'heading', error: 'danger' } } })
		store.error('Broken')
		settle()
		const item = items()[0]!
		expect(item.classList.contains('card')).toBe(true)
		expect(item.classList.contains('danger')).toBe(true)
		expect(item.querySelector('[data-slot=toast-title]')?.classList.contains('heading')).toBe(true)
	})
})
