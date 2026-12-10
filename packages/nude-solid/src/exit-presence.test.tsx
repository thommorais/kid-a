import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { Show, createSignal, flush } from 'solid-js'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { Accordion } from './accordion.jsx'
import { Collapsible } from './collapsible.jsx'
import { ComboboxDropdown, useCombobox } from './combobox-dropdown.jsx'
import { Dialog } from './dialog.jsx'
import { DropdownMenu } from './dropdown-menu.jsx'
import { Popover } from './popover.jsx'

const OPEN = 'data-test-popover-open'

beforeAll(() => {
	const matches = Element.prototype.matches
	HTMLElement.prototype.showPopover = function showPopover() {
		this.setAttribute(OPEN, '')
	}
	HTMLElement.prototype.hidePopover = function hidePopover() {
		this.removeAttribute(OPEN)
	}
	Element.prototype.matches = function popoverMatches(this: Element, selector: string) {
		return selector === ':popover-open' ? this.hasAttribute(OPEN) : matches.call(this, selector)
	} as typeof matches
})

let disposers: (() => void)[] = []

afterEach(() => {
	for (const dispose of [...disposers].reverse()) dispose()
	disposers = []
	flush()
})

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	disposers.push(() => {
		dispose()
		host.remove()
	})
	flush()
	return { ui: within(host), host }
}

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

const settle = async () => {
	flush()
	await frame()
	for (let round = 0; round < 5; round++) await Promise.resolve()
	flush()
}

const animateExit = (element: Element) => {
	let finish = () => {}
	const animation = {
		finished: new Promise<void>(resolve => {
			finish = resolve
		}),
		playState: 'running',
		playbackRate: 1,
		effect: { getComputedTiming: () => ({ endTime: 200 }) },
	} as unknown as Animation
	let running = [animation]
	Object.defineProperty(element, 'getAnimations', { configurable: true, value: () => running })
	return () => {
		running = []
		finish()
	}
}

const content = (host: HTMLElement, slot: string) => {
	const element = host.querySelector<HTMLElement>(`[data-slot=${slot}]`)
	if (!element) throw new Error(`missing ${slot}`)
	return element
}

describe('exit presence', () => {
	it('keeps a dialog open until its exit animation ends', async () => {
		const { ui, host } = mount(() => (
			<Dialog.Root defaultOpen>
				<Dialog.Content>
					<Dialog.Title>Confirm</Dialog.Title>
					<Dialog.Close>Cancel</Dialog.Close>
				</Dialog.Content>
			</Dialog.Root>
		))
		const dialog = content(host, 'dialog-content') as HTMLDialogElement
		expect(dialog.dataset.state).toBe('open')
		const finish = animateExit(dialog)
		fireEvent.click(ui.getByRole('button', { name: 'Cancel' }))
		await settle()
		expect(dialog.open).toBe(true)
		expect(dialog.dataset.state).toBe('closed')
		finish()
		await settle()
		expect(dialog.open).toBe(false)
	})

	it('keeps a popover shown until its exit animation ends', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>
					<Popover.Close>Done</Popover.Close>
				</Popover.Content>
			</Popover.Root>
		))
		const popover = content(host, 'popover-content')
		await settle()
		expect(popover.hasAttribute(OPEN)).toBe(true)
		const finish = animateExit(popover)
		fireEvent.click(ui.getByRole('button', { name: 'Done' }))
		await settle()
		expect(popover.hasAttribute(OPEN)).toBe(true)
		expect(popover.dataset.state).toBe('closed')
		finish()
		await settle()
		expect(popover.hasAttribute(OPEN)).toBe(false)
	})

	it('keeps a dropdown menu shown until its exit animation ends', async () => {
		const { ui, host } = mount(() => (
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Item>Copy</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		))
		const trigger = ui.getByRole('button', { name: 'Actions' })
		fireEvent.click(trigger)
		await settle()
		const menu = content(host, 'dropdown-menu-content')
		expect(menu.hasAttribute(OPEN)).toBe(true)
		const finish = animateExit(menu)
		fireEvent.click(trigger)
		await settle()
		expect(menu.hasAttribute(OPEN)).toBe(true)
		expect(menu.dataset.state).toBe('closed')
		finish()
		await settle()
		expect(menu.hasAttribute(OPEN)).toBe(false)
	})

	it('keeps a combobox list shown until its exit animation ends', async () => {
		const { ui, host } = mount(() => (
			<ComboboxDropdown.Root>
				<ComboboxDropdown.Trigger>Pick</ComboboxDropdown.Trigger>
				<ComboboxDropdown.Content />
			</ComboboxDropdown.Root>
		))
		const trigger = ui.getByRole('button', { name: 'Pick' })
		fireEvent.click(trigger)
		await settle()
		const list = content(host, 'combobox-dropdown-content')
		expect(list.hasAttribute(OPEN)).toBe(true)
		expect(list.dataset.state).toBe('open')
		const finish = animateExit(list)
		fireEvent.click(trigger)
		await settle()
		expect(list.hasAttribute(OPEN)).toBe(true)
		expect(list.dataset.state).toBe('closed')
		finish()
		await settle()
		expect(list.hasAttribute(OPEN)).toBe(false)
	})

	it('keeps collapsible content visible until its exit animation ends', async () => {
		const { ui, host } = mount(() => (
			<Collapsible.Root defaultOpen>
				<Collapsible.Trigger>Toggle</Collapsible.Trigger>
				<Collapsible.Content>Details</Collapsible.Content>
			</Collapsible.Root>
		))
		const region = content(host, 'collapsible-content')
		const finish = animateExit(region)
		fireEvent.click(ui.getByRole('button', { name: 'Toggle' }))
		await settle()
		expect(region.hidden).toBe(false)
		expect(region.dataset.state).toBe('closed')
		finish()
		await settle()
		expect(region.hidden).toBe(true)
	})

	it('keeps accordion content visible until its exit animation ends', async () => {
		const { ui, host } = mount(() => (
			<Accordion.Root defaultValue={['a']}>
				<Accordion.Item value='a'>
					<Accordion.Header>
						<Accordion.Trigger>A</Accordion.Trigger>
					</Accordion.Header>
					<Accordion.Content>Alpha</Accordion.Content>
				</Accordion.Item>
			</Accordion.Root>
		))
		const region = content(host, 'accordion-content')
		expect(region.dataset.state).toBe('open')
		const finish = animateExit(region)
		fireEvent.click(ui.getByRole('button', { name: 'A' }))
		await settle()
		expect(region.hidden).toBe(false)
		expect(region.dataset.state).toBe('closed')
		finish()
		await settle()
		expect(region.hidden).toBe(true)
	})

	it('makes closing content inert while it exits', async () => {
		const { ui, host } = mount(() => (
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Item>Copy</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		))
		const trigger = ui.getByRole('button', { name: 'Actions' })
		fireEvent.click(trigger)
		await settle()
		const menu = content(host, 'dropdown-menu-content')
		expect(menu.inert).toBe(false)
		const finish = animateExit(menu)
		fireEvent.click(trigger)
		await settle()
		expect(menu.inert).toBe(true)
		finish()
		await settle()
		fireEvent.click(trigger)
		await settle()
		expect(menu.inert).toBe(false)
	})

	it('keeps the combobox filter while the list exits and clears it on the next open', async () => {
		const { ui, host } = mount(() => (
			<ComboboxDropdown.Root>
				<ComboboxDropdown.Trigger>Pick</ComboboxDropdown.Trigger>
				<ComboboxDropdown.Content>
					<ComboboxDropdown.Frame>
						<ComboboxDropdown.Input aria-label='Search' />
						<ComboboxDropdown.List>
							<ComboboxDropdown.Item value='Software'>Software</ComboboxDropdown.Item>
							<ComboboxDropdown.Item value='Travel'>Travel</ComboboxDropdown.Item>
						</ComboboxDropdown.List>
					</ComboboxDropdown.Frame>
				</ComboboxDropdown.Content>
			</ComboboxDropdown.Root>
		))
		const trigger = ui.getByRole('button', { name: 'Pick' })
		fireEvent.click(trigger)
		await settle()
		fireEvent.input(ui.getByRole('combobox', { hidden: true }), { target: { value: 'Soft' } })
		flush()
		const list = content(host, 'combobox-dropdown-content')
		const finish = animateExit(list)
		fireEvent.click(trigger)
		await settle()
		expect(ui.queryByRole('option', { name: 'Travel', hidden: true })).toBeNull()
		finish()
		await settle()
		fireEvent.click(trigger)
		await settle()
		expect(ui.getByRole('option', { name: 'Travel', hidden: true })).toBeTruthy()
	})

	it('returns focus to the popover trigger when it starts to close', async () => {
		const { ui } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>
					<Popover.Close>Done</Popover.Close>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		const done = ui.getByRole('button', { name: 'Done', hidden: true })
		done.focus()
		fireEvent.click(done)
		flush()
		expect(document.activeElement).toBe(ui.getByRole('button', { name: 'Details' }))
	})

	it('returns focus to the opener of a non-modal dialog when it starts to close', async () => {
		const { ui } = mount(() => (
			<Dialog.Root modal={false}>
				<Dialog.Trigger>Open</Dialog.Trigger>
				<Dialog.Content>
					<Dialog.Title>Confirm</Dialog.Title>
					<Dialog.Close>Cancel</Dialog.Close>
				</Dialog.Content>
			</Dialog.Root>
		))
		const opener = ui.getByRole('button', { name: 'Open' })
		opener.focus()
		fireEvent.click(opener)
		await settle()
		const cancel = ui.getByRole('button', { name: 'Cancel' })
		cancel.focus()
		fireEvent.click(cancel)
		flush()
		expect(document.activeElement).toBe(opener)
	})

	it('returns focus to the collapsible trigger when its content closes', () => {
		const { ui } = mount(() => (
			<Collapsible.Root defaultOpen>
				<Collapsible.Trigger>Toggle</Collapsible.Trigger>
				<Collapsible.Content>
					<input aria-label='Inside' />
				</Collapsible.Content>
			</Collapsible.Root>
		))
		const inside = ui.getByRole('textbox', { name: 'Inside' })
		inside.focus()
		fireEvent.click(ui.getByRole('button', { name: 'Toggle' }))
		flush()
		expect(document.activeElement).toBe(ui.getByRole('button', { name: 'Toggle' }))
	})

	it('clears the combobox filter when a controlling parent opens it again', async () => {
		let setOpen = (_open: boolean) => undefined
		const { ui } = mount(() => {
			const [open, set] = createSignal(true)
			setOpen = next => {
				set(next)
			}
			return (
				<ComboboxDropdown.Root open={open()} onOpenChange={set}>
					<ComboboxDropdown.Content>
						<ComboboxDropdown.Frame>
							<ComboboxDropdown.Input aria-label='Search' />
							<ComboboxDropdown.List>
								<ComboboxDropdown.Item value='Software'>Software</ComboboxDropdown.Item>
								<ComboboxDropdown.Item value='Travel'>Travel</ComboboxDropdown.Item>
							</ComboboxDropdown.List>
						</ComboboxDropdown.Frame>
					</ComboboxDropdown.Content>
				</ComboboxDropdown.Root>
			)
		})
		await settle()
		fireEvent.input(ui.getByRole('combobox', { hidden: true }), { target: { value: 'Soft' } })
		flush()
		setOpen(false)
		await settle()
		setOpen(true)
		await settle()
		expect(ui.getByRole('option', { name: 'Travel', hidden: true })).toBeTruthy()
	})

	it('leaves focus return of a modal dialog to the native close', async () => {
		const { ui } = mount(() => (
			<Dialog.Root>
				<Dialog.Trigger>Open</Dialog.Trigger>
				<Dialog.Content>
					<Dialog.Title>Confirm</Dialog.Title>
					<Dialog.Close>Cancel</Dialog.Close>
				</Dialog.Content>
			</Dialog.Root>
		))
		const opener = ui.getByRole('button', { name: 'Open' })
		opener.focus()
		fireEvent.click(opener)
		await settle()
		const focus = vi.spyOn(opener, 'focus')
		const cancel = ui.getByRole('button', { name: 'Cancel' })
		cancel.focus()
		fireEvent.click(cancel)
		flush()
		expect(focus).not.toHaveBeenCalled()
	})

	it('moves focus into a dialog that opens again during its exit', async () => {
		let setOpen = (_open: boolean) => undefined
		const { host } = mount(() => {
			const [open, set] = createSignal(true)
			setOpen = next => {
				set(next)
			}
			return (
				<>
					<button type='button'>Outside</button>
					<Dialog.Root open={open()} onOpenChange={set}>
						<Dialog.Content>
							<Dialog.Title>Confirm</Dialog.Title>
							<button type='button'>Inside</button>
						</Dialog.Content>
					</Dialog.Root>
				</>
			)
		})
		await settle()
		const dialog = content(host, 'dialog-content') as HTMLDialogElement
		const finish = animateExit(dialog)
		setOpen(false)
		await settle()
		host.querySelector<HTMLButtonElement>('button')?.focus()
		setOpen(true)
		flush()
		expect(dialog.contains(document.activeElement)).toBe(true)
		finish()
	})

	it('falls back to the dialog when the first match cannot take focus', async () => {
		let setOpen = (_open: boolean) => undefined
		const { host } = mount(() => {
			const [open, set] = createSignal(true)
			setOpen = next => {
				set(next)
			}
			return (
				<Dialog.Root open={open()} onOpenChange={set}>
					<Dialog.Content>
						<Dialog.Title>Confirm</Dialog.Title>
						<input type='hidden' />
					</Dialog.Content>
				</Dialog.Root>
			)
		})
		await settle()
		const dialog = content(host, 'dialog-content') as HTMLDialogElement
		dialog.tabIndex = -1
		const hidden = dialog.querySelector('input') as HTMLInputElement
		hidden.focus = () => undefined
		const finish = animateExit(dialog)
		setOpen(false)
		await settle()
		setOpen(true)
		flush()
		expect(document.activeElement).toBe(dialog)
		finish()
	})

	it('records the new opener when a non-modal dialog opens again during its exit', async () => {
		let setOpen = (_open: boolean) => undefined
		const { ui, host } = mount(() => {
			const [open, set] = createSignal(true)
			setOpen = next => {
				set(next)
			}
			return (
				<>
					<button type='button'>Second</button>
					<Dialog.Root modal={false} open={open()} onOpenChange={set}>
						<Dialog.Content>
							<Dialog.Title>Confirm</Dialog.Title>
							<button type='button'>Inside</button>
						</Dialog.Content>
					</Dialog.Root>
				</>
			)
		})
		await settle()
		const dialog = content(host, 'dialog-content') as HTMLDialogElement
		const finish = animateExit(dialog)
		setOpen(false)
		await settle()
		const second = ui.getByRole('button', { name: 'Second' })
		second.focus()
		setOpen(true)
		flush()
		setOpen(false)
		flush()
		expect(document.activeElement).toBe(second)
		finish()
	})

	it('keeps an inert prop from the caller', () => {
		const { host } = mount(() => (
			<Collapsible.Root defaultOpen>
				<Collapsible.Trigger>Toggle</Collapsible.Trigger>
				<Collapsible.Content inert>Details</Collapsible.Content>
			</Collapsible.Root>
		))
		expect(content(host, 'collapsible-content').inert).toBe(true)
	})

	it('keeps a combobox query set in the same tick as the open', async () => {
		let openWith = (_query: string) => undefined
		const Opener = () => {
			const context = useCombobox()
			openWith = query => {
				context.actions.setOpen(true)
				context.actions.search(query)
			}
			return null
		}
		const { ui } = mount(() => (
			<ComboboxDropdown.Root>
				<Opener />
				<ComboboxDropdown.Content>
					<ComboboxDropdown.Frame>
						<ComboboxDropdown.Input aria-label='Search' />
						<ComboboxDropdown.List>
							<ComboboxDropdown.Item value='Software'>Software</ComboboxDropdown.Item>
							<ComboboxDropdown.Item value='Travel'>Travel</ComboboxDropdown.Item>
						</ComboboxDropdown.List>
					</ComboboxDropdown.Frame>
				</ComboboxDropdown.Content>
			</ComboboxDropdown.Root>
		))
		openWith('Soft')
		await settle()
		expect(ui.queryByRole('option', { name: 'Travel', hidden: true })).toBeNull()
		expect(ui.getByRole('option', { name: 'Software', hidden: true })).toBeTruthy()
	})

	it('filters the current session after a controlling parent refuses to open', async () => {
		let requestOpen = () => undefined
		const Opener = () => {
			const context = useCombobox()
			requestOpen = () => {
				context.actions.setOpen(true)
			}
			return null
		}
		const { ui } = mount(() => (
			<ComboboxDropdown.Root open={false}>
				<Opener />
				<ComboboxDropdown.Frame>
					<ComboboxDropdown.Input aria-label='Search' />
					<ComboboxDropdown.List>
						<ComboboxDropdown.Item value='Software'>Software</ComboboxDropdown.Item>
						<ComboboxDropdown.Item value='Travel'>Travel</ComboboxDropdown.Item>
					</ComboboxDropdown.List>
				</ComboboxDropdown.Frame>
			</ComboboxDropdown.Root>
		))
		requestOpen()
		await settle()
		fireEvent.input(ui.getByRole('combobox'), { target: { value: 'Soft' } })
		flush()
		expect(ui.queryByRole('option', { name: 'Travel' })).toBeNull()
	})

	it('clears the combobox filter when its content unmounts on close', async () => {
		let setOpen = (_open: boolean) => undefined
		const { ui } = mount(() => {
			const [open, set] = createSignal(true)
			setOpen = next => {
				set(next)
			}
			return (
				<ComboboxDropdown.Root open={open()} onOpenChange={set}>
					<Show when={open()}>
						<ComboboxDropdown.Content>
							<ComboboxDropdown.Frame>
								<ComboboxDropdown.Input aria-label='Search' />
								<ComboboxDropdown.List>
									<ComboboxDropdown.Item value='Software'>Software</ComboboxDropdown.Item>
									<ComboboxDropdown.Item value='Travel'>Travel</ComboboxDropdown.Item>
								</ComboboxDropdown.List>
							</ComboboxDropdown.Frame>
						</ComboboxDropdown.Content>
					</Show>
				</ComboboxDropdown.Root>
			)
		})
		await settle()
		fireEvent.input(ui.getByRole('combobox', { hidden: true }), { target: { value: 'Soft' } })
		flush()
		setOpen(false)
		await settle()
		setOpen(true)
		await settle()
		expect(ui.getByRole('option', { name: 'Travel', hidden: true })).toBeTruthy()
	})

	it('keeps the old opener when a dialog opens again while focus is on the body', async () => {
		let setOpen = (_open: boolean) => undefined
		const { ui, host } = mount(() => {
			const [open, set] = createSignal(false)
			setOpen = next => {
				set(next)
			}
			return (
				<>
					<button type='button'>First</button>
					<Dialog.Root modal={false} open={open()} onOpenChange={set}>
						<Dialog.Content>
							<Dialog.Title>Confirm</Dialog.Title>
							<button type='button'>Inside</button>
						</Dialog.Content>
					</Dialog.Root>
				</>
			)
		})
		const first = ui.getByRole('button', { name: 'First' })
		first.focus()
		setOpen(true)
		await settle()
		const dialog = content(host, 'dialog-content') as HTMLDialogElement
		const finish = animateExit(dialog)
		setOpen(false)
		await settle()
		;(document.activeElement as HTMLElement | null)?.blur()
		setOpen(true)
		flush()
		setOpen(false)
		flush()
		expect(document.activeElement).toBe(first)
		finish()
	})

	it('returns collapsible focus to a trigger outside the closing content', () => {
		const { ui } = mount(() => (
			<Collapsible.Root defaultOpen>
				<Collapsible.Content>
					<Collapsible.Trigger>Hide</Collapsible.Trigger>
				</Collapsible.Content>
				<Collapsible.Trigger>Toggle</Collapsible.Trigger>
			</Collapsible.Root>
		))
		const hide = ui.getByRole('button', { name: 'Hide' })
		hide.focus()
		fireEvent.click(hide)
		flush()
		expect(document.activeElement).toBe(ui.getByRole('button', { name: 'Toggle' }))
	})

	it('sets data-starting-style on open and data-ending-style while exiting', async () => {
		const { ui, host } = mount(() => (
			<Collapsible.Root>
				<Collapsible.Trigger>Toggle</Collapsible.Trigger>
				<Collapsible.Content>Details</Collapsible.Content>
			</Collapsible.Root>
		))
		const region = content(host, 'collapsible-content')
		const trigger = ui.getByRole('button', { name: 'Toggle' })
		fireEvent.click(trigger)
		flush()
		expect(region.hasAttribute('data-starting-style')).toBe(true)
		await settle()
		await new Promise(resolve => setTimeout(resolve))
		flush()
		expect(region.hasAttribute('data-starting-style')).toBe(false)
		const finish = animateExit(region)
		fireEvent.click(trigger)
		await settle()
		expect(region.hasAttribute('data-ending-style')).toBe(true)
		finish()
		await settle()
		expect(region.hasAttribute('data-ending-style')).toBe(false)
	})
})
