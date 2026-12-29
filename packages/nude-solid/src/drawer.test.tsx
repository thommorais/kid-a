import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { flush } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Drawer } from './drawer.jsx'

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

const settle = async () => {
	flush()
	await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
	await Promise.resolve()
	flush()
}

afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
})

const mountDrawer = (side?: 'bottom' | 'right') => {
	const ui = mount(() => (
		<Drawer.Root>
			<Drawer.Trigger>Open</Drawer.Trigger>
			<Drawer.Content side={side}>
				<Drawer.Title>Move to folder</Drawer.Title>
				<Drawer.Description>Pick a folder.</Drawer.Description>
				<input aria-label='Folder' />
				<Drawer.Close>Cancel</Drawer.Close>
			</Drawer.Content>
		</Drawer.Root>
	))
	fireEvent.click(ui.getByRole('button', { name: 'Open' }))
	flush()
	const drawer = ui.getByRole('dialog', { name: 'Move to folder' }) as HTMLDialogElement
	vi.spyOn(drawer, 'getBoundingClientRect').mockReturnValue(DOMRect.fromRect({ x: 0, y: 400, width: 320, height: 400 }))
	return { ui, drawer }
}

const drag = (target: Element, distance: number, duration: number, steps = 4) => {
	let now = 1000
	const clock = vi.spyOn(performance, 'now').mockImplementation(() => now)
	fireEvent.pointerDown(target, { pointerId: 1, button: 0, clientY: 100 })
	for (let step = 1; step <= steps; step++) {
		now += duration / steps
		fireEvent.pointerMove(target, { pointerId: 1, clientY: 100 + (distance * step) / steps })
	}
	flush()
	const during = { translate: (target.closest('dialog') as HTMLDialogElement).style.translate }
	fireEvent.pointerUp(target, { pointerId: 1, clientY: 100 + distance })
	flush()
	clock.mockRestore()
	return during
}

describe('Drawer', () => {
	it('opens from the trigger as a modal labelled by its title', () => {
		const { ui, drawer } = mountDrawer()

		expect(drawer.open).toBe(true)
		expect(drawer.dataset.slot).toBe('drawer-content')
		expect(ui.getByRole('button', { name: 'Open' }).getAttribute('aria-expanded')).toBe('true')
		expect(drawer.getAttribute('aria-labelledby')).toBe(ui.getByText('Move to folder').id)
	})

	it('closes from its close button and from Escape', async () => {
		const { ui, drawer } = mountDrawer()

		fireEvent.click(ui.getByRole('button', { name: 'Cancel' }))
		await settle()
		expect(drawer.open).toBe(false)

		fireEvent.click(ui.getByRole('button', { name: 'Open' }))
		flush()
		fireEvent(drawer, new Event('cancel', { cancelable: true }))
		flush()
		expect(ui.getByRole('button', { name: 'Open' }).getAttribute('aria-expanded')).toBe('false')
	})

	it('follows the pointer down while dragged', () => {
		const { ui, drawer } = mountDrawer()
		const title = ui.getByText('Move to folder')

		fireEvent.pointerDown(title, { pointerId: 1, button: 0, clientY: 100 })
		fireEvent.pointerMove(title, { pointerId: 1, clientY: 160 })
		flush()

		expect(drawer.style.translate).toBe('0 60px')
		expect(drawer.hasAttribute('data-dragging')).toBe(true)
	})

	it('closes when pulled a quarter of its height', async () => {
		const { ui, drawer } = mountDrawer()

		drag(ui.getByText('Move to folder'), 120, 1000)
		await settle()

		expect(drawer.open).toBe(false)
	})

	it('closes on a fast flick over a short distance', async () => {
		const { ui, drawer } = mountDrawer()

		drag(ui.getByText('Move to folder'), 50, 50)
		await settle()

		expect(drawer.open).toBe(false)
	})

	it('springs back from a short, slow pull', () => {
		const { ui, drawer } = mountDrawer()

		const during = drag(ui.getByText('Move to folder'), 60, 1000)

		expect(during.translate).toBe('0 60px')
		expect(drawer.open).toBe(true)
		expect(drawer.style.translate).toBe('')
		expect(drawer.hasAttribute('data-dragging')).toBe(false)
	})

	it('ignores a pointer that moves less than the drag slop', () => {
		const { ui, drawer } = mountDrawer()
		const title = ui.getByText('Move to folder')

		fireEvent.pointerDown(title, { pointerId: 1, button: 0, clientY: 100 })
		fireEvent.pointerMove(title, { pointerId: 1, clientY: 103 })
		flush()

		expect(drawer.style.translate).toBe('')
		expect(drawer.hasAttribute('data-dragging')).toBe(false)
	})

	it('ignores a fast flick shorter than 24px', async () => {
		const { ui, drawer } = mountDrawer()

		drag(ui.getByText('Move to folder'), 20, 10)
		await settle()

		expect(drawer.open).toBe(true)
	})

	it('leaves a gesture that starts upward to scrolling', () => {
		const { ui, drawer } = mountDrawer()
		const title = ui.getByText('Move to folder')

		fireEvent.pointerDown(title, { pointerId: 1, button: 0, clientY: 100 })
		fireEvent.pointerMove(title, { pointerId: 1, clientY: 90 })
		fireEvent.pointerMove(title, { pointerId: 1, clientY: 250 })
		flush()

		expect(drawer.style.translate).toBe('')
		expect(drawer.hasAttribute('data-dragging')).toBe(false)
	})

	it('springs back when the browser cancels the gesture', async () => {
		const { ui, drawer } = mountDrawer()
		const title = ui.getByText('Move to folder')
		let now = 1000
		const clock = vi.spyOn(performance, 'now').mockImplementation(() => now)

		fireEvent.pointerDown(title, { pointerId: 1, button: 0, clientY: 100 })
		now += 20
		fireEvent.pointerMove(title, { pointerId: 1, clientY: 160 })
		now += 20
		fireEvent.pointerCancel(title, { pointerId: 1, clientY: 160 })
		await settle()
		clock.mockRestore()

		expect(drawer.open).toBe(true)
		expect(drawer.style.translate).toBe('')
		expect(drawer.hasAttribute('data-dragging')).toBe(false)
	})

	it('leaves touch scrolling of its content to the browser', () => {
		const { drawer } = mountDrawer()

		expect(drawer.style.touchAction).toBe('')
	})

	it('stops the browser from panning only while the drawer is dragged', () => {
		const { ui } = mountDrawer()
		const title = ui.getByText('Move to folder')
		const touchMove = () => {
			const event = new Event('touchmove', { bubbles: true, cancelable: true })
			title.dispatchEvent(event)
			return event.defaultPrevented
		}

		fireEvent.pointerDown(title, { pointerId: 1, button: 0, clientY: 100 })
		expect(touchMove()).toBe(false)

		fireEvent.pointerMove(title, { pointerId: 1, clientY: 120 })
		expect(touchMove()).toBe(true)

		fireEvent.pointerUp(title, { pointerId: 1, clientY: 120 })
		expect(touchMove()).toBe(false)
	})

	it('does not drag from a form control', () => {
		const { ui, drawer } = mountDrawer()

		drag(ui.getByLabelText('Folder'), 200, 1000)

		expect(drawer.open).toBe(true)
		expect(drawer.style.translate).toBe('')
	})

	it('swallows the click that ends a drag on a button', () => {
		const { ui, drawer } = mountDrawer()
		const cancel = ui.getByRole('button', { name: 'Cancel' })

		drag(cancel, 60, 1000)
		fireEvent.click(cancel)
		flush()

		expect(drawer.open).toBe(true)
	})

	it('puts the drawer back at rest when it opens again', () => {
		const { ui, drawer } = mountDrawer()

		drag(ui.getByText('Move to folder'), 120, 1000)
		fireEvent.click(ui.getByRole('button', { name: 'Open' }))
		flush()

		expect(drawer.open).toBe(true)
		expect(drawer.style.translate).toBe('')
	})
})

describe('Drawer on the right side', () => {
	const pull = (target: Element, distance: number, duration: number) => {
		let now = 1000
		const clock = vi.spyOn(performance, 'now').mockImplementation(() => now)
		fireEvent.pointerDown(target, { pointerId: 1, button: 0, clientX: 100, clientY: 100 })
		for (let step = 1; step <= 4; step++) {
			now += duration / 4
			fireEvent.pointerMove(target, { pointerId: 1, clientX: 100 + (distance * step) / 4, clientY: 100 })
		}
		flush()
		const translate = (target.closest('dialog') as HTMLDialogElement).style.translate
		fireEvent.pointerUp(target, { pointerId: 1, clientX: 100 + distance, clientY: 100 })
		flush()
		clock.mockRestore()
		return translate
	}

	it('marks its side and follows the pointer to the right while dragged', () => {
		const { ui, drawer } = mountDrawer('right')

		expect(drawer.dataset.side).toBe('right')
		expect(pull(ui.getByText('Move to folder'), 60, 1000)).toBe('60px 0')
		expect(drawer.open).toBe(true)
	})

	it('closes when pulled a quarter of its width', async () => {
		const { ui, drawer } = mountDrawer('right')

		pull(ui.getByText('Move to folder'), 90, 1000)
		await settle()

		expect(drawer.open).toBe(false)
	})

	it('leaves a vertical gesture to scrolling', () => {
		const { ui, drawer } = mountDrawer('right')
		const title = ui.getByText('Move to folder')

		fireEvent.pointerDown(title, { pointerId: 1, button: 0, clientX: 100, clientY: 100 })
		fireEvent.pointerMove(title, { pointerId: 1, clientX: 100, clientY: 200 })
		fireEvent.pointerMove(title, { pointerId: 1, clientX: 200, clientY: 200 })
		flush()

		expect(drawer.style.translate).toBe('')
		expect(drawer.hasAttribute('data-dragging')).toBe(false)
	})

	it('marks the bottom side by default', () => {
		const { drawer } = mountDrawer()

		expect(drawer.dataset.side).toBe('bottom')
	})
})
