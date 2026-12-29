import { fireEvent, within } from '@testing-library/dom'
import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ComboboxDropdown } from './combobox-dropdown.jsx'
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
	document.body.replaceChildren()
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

const slot = (host: HTMLElement, name: string) => {
	const element = host.querySelector<HTMLElement>(`[data-slot=${name}]`)
	if (!element) throw new Error(`missing ${name}`)
	return element
}

const pressOutside = () => {
	const outside = document.createElement('div')
	document.body.append(outside)
	fireEvent.pointerDown(outside, { pointerType: 'mouse', button: 0 })
	fireEvent.pointerUp(outside, { pointerType: 'mouse', button: 0 })
	fireEvent.click(outside)
}

const escape = (target: Element) => fireEvent.keyDown(target, { key: 'Escape' })

describe('dismiss layer', () => {
	it('shows popover content as a manual popover', async () => {
		const { host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>Body</Popover.Content>
			</Popover.Root>
		))
		await settle()
		expect(slot(host, 'popover-content').getAttribute('popover')).toBe('manual')
	})

	it('plays the popover exit after Escape and returns focus to the trigger', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>
					<button type='button'>Inside</button>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		const popover = slot(host, 'popover-content')
		const finish = animateExit(popover)
		const inside = ui.getByRole('button', { name: 'Inside', hidden: true })
		inside.focus()
		escape(inside)
		await settle()
		expect(popover.dataset.state).toBe('closed')
		expect(popover.hasAttribute(OPEN)).toBe(true)
		expect(document.activeElement).toBe(ui.getByRole('button', { name: 'Details' }))
		finish()
		await settle()
		expect(popover.hasAttribute(OPEN)).toBe(false)
	})

	it('plays the dropdown menu exit after a press outside', async () => {
		const { ui, host } = mount(() => (
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Item>Copy</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		))
		fireEvent.click(ui.getByRole('button', { name: 'Actions' }))
		await settle()
		const menu = slot(host, 'dropdown-menu-content')
		const finish = animateExit(menu)
		pressOutside()
		await settle()
		expect(menu.dataset.state).toBe('closed')
		expect(menu.hasAttribute(OPEN)).toBe(true)
		finish()
		await settle()
		expect(menu.hasAttribute(OPEN)).toBe(false)
	})

	it('closes once when the trigger is pressed while open', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>Body</Popover.Content>
			</Popover.Root>
		))
		await settle()
		const trigger = ui.getByRole('button', { name: 'Details' })
		fireEvent.pointerDown(trigger, { pointerType: 'mouse', button: 0 })
		fireEvent.click(trigger)
		await settle()
		expect(slot(host, 'popover-content').dataset.state).toBe('closed')
	})

	it('keeps a parent popover open for a press inside a nested one', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Outer</Popover.Trigger>
				<Popover.Content data-testid='outer'>
					<Popover.Root defaultOpen>
						<Popover.Trigger>Inner</Popover.Trigger>
						<Popover.Content data-testid='inner'>
							<button type='button'>Deep</button>
						</Popover.Content>
					</Popover.Root>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		const deep = ui.getByRole('button', { name: 'Deep', hidden: true })
		fireEvent.pointerDown(deep, { pointerType: 'mouse', button: 0 })
		await settle()
		expect(host.querySelector<HTMLElement>('[data-testid=outer]')?.dataset.state).toBe('open')
		expect(host.querySelector<HTMLElement>('[data-testid=inner]')?.dataset.state).toBe('open')
	})

	it('closes only the nested popover on Escape', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Outer</Popover.Trigger>
				<Popover.Content data-testid='outer'>
					<Popover.Root defaultOpen>
						<Popover.Trigger>Inner</Popover.Trigger>
						<Popover.Content data-testid='inner'>
							<button type='button'>Deep</button>
						</Popover.Content>
					</Popover.Root>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		escape(ui.getByRole('button', { name: 'Deep', hidden: true }))
		await settle()
		expect(host.querySelector<HTMLElement>('[data-testid=outer]')?.dataset.state).toBe('open')
		expect(host.querySelector<HTMLElement>('[data-testid=inner]')?.dataset.state).toBe('closed')
	})

	it('plays the combobox exit after a press outside', async () => {
		const { ui, host } = mount(() => (
			<ComboboxDropdown.Root>
				<ComboboxDropdown.Trigger>Pick</ComboboxDropdown.Trigger>
				<ComboboxDropdown.Content />
			</ComboboxDropdown.Root>
		))
		fireEvent.click(ui.getByRole('button', { name: 'Pick' }))
		await settle()
		const list = slot(host, 'combobox-dropdown-content')
		expect(list.getAttribute('popover')).toBe('manual')
		const finish = animateExit(list)
		pressOutside()
		await settle()
		expect(list.dataset.state).toBe('closed')
		expect(list.hasAttribute(OPEN)).toBe(true)
		finish()
		await settle()
		expect(list.hasAttribute(OPEN)).toBe(false)
	})

	it('leaves Escape to a modal dialog above a popover', async () => {
		const { ui } = mount(() => (
			<>
				<Popover.Root defaultOpen>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>Body</Popover.Content>
				</Popover.Root>
				<Dialog.Root defaultOpen>
					<Dialog.Content>
						<Dialog.Title>Confirm</Dialog.Title>
						<button type='button'>Inside</button>
					</Dialog.Content>
				</Dialog.Root>
			</>
		))
		await settle()
		const inside = ui.getByRole('button', { name: 'Inside' })
		const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
		inside.dispatchEvent(event)
		await settle()
		expect(event.defaultPrevented).toBe(false)
	})

	it('closes an open popover when another one opens without a press', async () => {
		let openSecond = () => undefined
		const { host } = mount(() => {
			const [second, setSecond] = createSignal(false)
			openSecond = () => {
				setSecond(true)
			}
			return (
				<>
					<Popover.Root defaultOpen>
						<Popover.Trigger>First</Popover.Trigger>
						<Popover.Content data-testid='first'>One</Popover.Content>
					</Popover.Root>
					<Popover.Root open={second()} onOpenChange={setSecond}>
						<Popover.Trigger>Second</Popover.Trigger>
						<Popover.Content data-testid='second'>Two</Popover.Content>
					</Popover.Root>
				</>
			)
		})
		await settle()
		openSecond()
		await settle()
		expect(host.querySelector<HTMLElement>('[data-testid=first]')?.dataset.state).toBe('closed')
		expect(host.querySelector<HTMLElement>('[data-testid=second]')?.dataset.state).toBe('open')
	})

	it('returns focus to the trigger after a press on a part of the page that takes no focus', async () => {
		const { ui } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>
					<button type='button'>Inside</button>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		ui.getByRole('button', { name: 'Inside', hidden: true }).focus()
		const outside = document.createElement('div')
		document.body.append(outside)
		fireEvent.pointerDown(outside, { pointerType: 'mouse', button: 0 })
		;(document.activeElement as HTMLElement | null)?.blur()
		await new Promise(resolve => setTimeout(resolve))
		await settle()
		expect(document.activeElement).toBe(ui.getByRole('button', { name: 'Details' }))
	})

	it('closes a nested popover when its parent closes', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Outer</Popover.Trigger>
				<Popover.Content data-testid='outer'>
					<Popover.Close>Done</Popover.Close>
					<Popover.Root defaultOpen>
						<Popover.Trigger>Inner</Popover.Trigger>
						<Popover.Content data-testid='inner'>Deep</Popover.Content>
					</Popover.Root>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		fireEvent.click(ui.getByRole('button', { name: 'Done', hidden: true }))
		await settle()
		expect(host.querySelector<HTMLElement>('[data-testid=outer]')?.dataset.state).toBe('closed')
		expect(host.querySelector<HTMLElement>('[data-testid=inner]')?.dataset.state).toBe('closed')
	})

	it('passes Escape through a non-modal dialog to the popover below', async () => {
		const { ui, host } = mount(() => (
			<>
				<Popover.Root defaultOpen>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>Body</Popover.Content>
				</Popover.Root>
				<Dialog.Root defaultOpen modal={false}>
					<Dialog.Content>
						<Dialog.Title>Note</Dialog.Title>
						<button type='button'>Inside</button>
					</Dialog.Content>
				</Dialog.Root>
			</>
		))
		await settle()
		escape(ui.getByRole('button', { name: 'Inside' }))
		await settle()
		expect(slot(host, 'popover-content').dataset.state).toBe('closed')
	})

	it('closes an outside popover when a modal dialog opens', async () => {
		let openDialog = () => undefined
		const { host } = mount(() => {
			const [open, setOpen] = createSignal(false)
			openDialog = () => {
				setOpen(true)
			}
			return (
				<>
					<Popover.Root defaultOpen>
						<Popover.Trigger>Details</Popover.Trigger>
						<Popover.Content>Body</Popover.Content>
					</Popover.Root>
					<Dialog.Root open={open()} onOpenChange={setOpen}>
						<Dialog.Content>
							<Dialog.Title>Confirm</Dialog.Title>
						</Dialog.Content>
					</Dialog.Root>
				</>
			)
		})
		await settle()
		openDialog()
		await settle()
		expect(slot(host, 'popover-content').dataset.state).toBe('closed')
	})

	it('keeps an outer popover open for a popover inside a dialog inside it', async () => {
		const { host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Outer</Popover.Trigger>
				<Popover.Content data-testid='outer'>
					<Dialog.Root defaultOpen modal={false}>
						<Dialog.Content>
							<Dialog.Title>Inner dialog</Dialog.Title>
							<Popover.Root defaultOpen>
								<Popover.Trigger>Inner</Popover.Trigger>
								<Popover.Content data-testid='inner'>Deep</Popover.Content>
							</Popover.Root>
						</Dialog.Content>
					</Dialog.Root>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		expect(host.querySelector<HTMLElement>('[data-testid=outer]')?.dataset.state).toBe('open')
		expect(host.querySelector<HTMLElement>('[data-testid=inner]')?.dataset.state).toBe('open')
	})

	it('replaces other popovers again when it reopens during its exit', async () => {
		let setFirst = (_open: boolean) => undefined
		let setSecond = (_open: boolean) => undefined
		const { host } = mount(() => {
			const [first, set1] = createSignal(true)
			const [second, set2] = createSignal(false)
			setFirst = next => {
				set1(next)
			}
			setSecond = next => {
				set2(next)
			}
			return (
				<>
					<Popover.Root open={first()} onOpenChange={set1}>
						<Popover.Trigger>First</Popover.Trigger>
						<Popover.Content data-testid='first'>One</Popover.Content>
					</Popover.Root>
					<Popover.Root open={second()} onOpenChange={set2}>
						<Popover.Trigger>Second</Popover.Trigger>
						<Popover.Content data-testid='second'>Two</Popover.Content>
					</Popover.Root>
				</>
			)
		})
		await settle()
		const first = host.querySelector<HTMLElement>('[data-testid=first]') as HTMLElement
		const finish = animateExit(first)
		setFirst(false)
		await settle()
		setSecond(true)
		await settle()
		setFirst(true)
		await settle()
		expect(host.querySelector<HTMLElement>('[data-testid=second]')?.dataset.state).toBe('closed')
		finish()
	})

	it.each([
		[
			'popover-content',
			() => (
				<Popover.Root defaultOpen>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>Body</Popover.Content>
				</Popover.Root>
			),
		],
		[
			'combobox-dropdown-content',
			() => (
				<ComboboxDropdown.Root defaultOpen>
					<ComboboxDropdown.Trigger>Pick</ComboboxDropdown.Trigger>
					<ComboboxDropdown.Content />
				</ComboboxDropdown.Root>
			),
		],
	] as const)('closes %s when outside code hides it', async (name, component) => {
		const { host } = mount(component)
		await settle()
		const content = slot(host, name)
		content.hidePopover()
		content.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed', oldState: 'open' }))
		await settle()
		expect(content.dataset.state).toBe('closed')
	})

	it('returns focus to the trigger after Escape while focus is on the body', async () => {
		const { ui } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>Body</Popover.Content>
			</Popover.Root>
		))
		await settle()
		;(document.activeElement as HTMLElement | null)?.blur()
		escape(document.body)
		await settle()
		expect(document.activeElement).toBe(ui.getByRole('button', { name: 'Details' }))
	})

	it('closes a dialog nested in a popover when the popover closes', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Outer</Popover.Trigger>
				<Popover.Content>
					<Popover.Close>Done</Popover.Close>
					<Dialog.Root defaultOpen modal={false}>
						<Dialog.Content>
							<Dialog.Title>Inner dialog</Dialog.Title>
						</Dialog.Content>
					</Dialog.Root>
				</Popover.Content>
			</Popover.Root>
		))
		await settle()
		fireEvent.click(ui.getByRole('button', { name: 'Done', hidden: true }))
		await settle()
		expect(slot(host, 'dialog-content').dataset.state).toBe('closed')
	})

	it('keeps a non-modal dialog open when a sibling popover opens', async () => {
		let openPopover = () => undefined
		const { host } = mount(() => {
			const [open, setOpen] = createSignal(false)
			openPopover = () => {
				setOpen(true)
			}
			return (
				<>
					<Dialog.Root defaultOpen modal={false}>
						<Dialog.Content>
							<Dialog.Title>Note</Dialog.Title>
						</Dialog.Content>
					</Dialog.Root>
					<Popover.Root open={open()} onOpenChange={setOpen}>
						<Popover.Trigger>Details</Popover.Trigger>
						<Popover.Content>Body</Popover.Content>
					</Popover.Root>
				</>
			)
		})
		await settle()
		openPopover()
		await settle()
		expect(slot(host, 'dialog-content').dataset.state).toBe('open')
	})

	it('returns focus to the trigger after outside code hides the popover', async () => {
		const { ui, host } = mount(() => (
			<Popover.Root defaultOpen>
				<Popover.Trigger>Details</Popover.Trigger>
				<Popover.Content>Body</Popover.Content>
			</Popover.Root>
		))
		await settle()
		const content = slot(host, 'popover-content')
		;(document.activeElement as HTMLElement | null)?.blur()
		content.hidePopover()
		content.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed', oldState: 'open' }))
		await settle()
		expect(document.activeElement).toBe(ui.getByRole('button', { name: 'Details' }))
	})

	describe('close requests', () => {
		type Watcher = { onclose: (() => void) | null; destroyed: boolean; destroy: () => void; requestClose: () => void }
		let watchers: Watcher[] = []

		beforeEach(() => {
			watchers = []
			vi.stubGlobal(
				'CloseWatcher',
				class {
					onclose: (() => void) | null = null
					destroyed = false
					constructor() {
						watchers.push(this)
					}
					destroy() {
						this.destroyed = true
					}
					requestClose() {
						if (this.destroyed) return
						this.destroyed = true
						this.onclose?.()
					}
				},
			)
		})

		it('closes a popover on a close request that is not the Escape key', async () => {
			const { host } = mount(() => (
				<Popover.Root defaultOpen>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>Body</Popover.Content>
				</Popover.Root>
			))
			await settle()
			watchers.at(-1)?.requestClose()
			await settle()
			expect(slot(host, 'popover-content').dataset.state).toBe('closed')
		})

		it('destroys the watcher once the popover is gone', async () => {
			const { ui } = mount(() => (
				<Popover.Root defaultOpen>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>
						<Popover.Close>Done</Popover.Close>
					</Popover.Content>
				</Popover.Root>
			))
			await settle()
			fireEvent.click(ui.getByRole('button', { name: 'Done', hidden: true }))
			await settle()
			expect(watchers.length).toBeGreaterThan(0)
			expect(watchers.every(watcher => watcher.destroyed)).toBe(true)
		})

		it('ignores a close request in the same task as an Escape it handled', async () => {
			const changed = vi.fn()
			const { ui } = mount(() => (
				<Popover.Root defaultOpen onOpenChange={changed}>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>
						<button type='button'>Inside</button>
					</Popover.Content>
				</Popover.Root>
			))
			await settle()
			const watcher = watchers.at(-1)
			escape(ui.getByRole('button', { name: 'Inside', hidden: true }))
			watcher?.requestClose()
			await settle()
			expect(changed).toHaveBeenCalledTimes(1)
		})

		it('watches again when the popover stays open after a close request', async () => {
			const { host } = mount(() => (
				<Popover.Root open onOpenChange={() => undefined}>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>Body</Popover.Content>
				</Popover.Root>
			))
			await settle()
			watchers.at(-1)?.requestClose()
			await settle()
			await new Promise(resolve => setTimeout(resolve))
			expect(slot(host, 'popover-content').dataset.state).toBe('open')
			expect(watchers.filter(watcher => !watcher.destroyed)).toHaveLength(1)
		})

		it('uses one watcher and closes only the top layer on a close request', async () => {
			const { host } = mount(() => (
				<Popover.Root defaultOpen>
					<Popover.Trigger>Outer</Popover.Trigger>
					<Popover.Content data-testid='outer'>
						<Popover.Root defaultOpen>
							<Popover.Trigger>Inner</Popover.Trigger>
							<Popover.Content data-testid='inner'>Deep</Popover.Content>
						</Popover.Root>
					</Popover.Content>
				</Popover.Root>
			))
			await settle()
			expect(watchers.filter(watcher => !watcher.destroyed)).toHaveLength(1)
			watchers.find(watcher => !watcher.destroyed)?.requestClose()
			await settle()
			expect(host.querySelector<HTMLElement>('[data-testid=outer]')?.dataset.state).toBe('open')
			expect(host.querySelector<HTMLElement>('[data-testid=inner]')?.dataset.state).toBe('closed')
		})

		it('ignores a close request for a layer that is already exiting', async () => {
			const changed = vi.fn()
			const { ui, host } = mount(() => (
				<Popover.Root defaultOpen onOpenChange={changed}>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>
						<Popover.Close>Done</Popover.Close>
					</Popover.Content>
				</Popover.Root>
			))
			await settle()
			const finish = animateExit(slot(host, 'popover-content'))
			fireEvent.click(ui.getByRole('button', { name: 'Done', hidden: true }))
			await settle()
			for (const watcher of watchers.filter(watcher => !watcher.destroyed)) watcher.requestClose()
			await settle()
			expect(changed).toHaveBeenCalledTimes(1)
			finish()
		})

		it('makes the shared watcher the newest when another layer opens', async () => {
			let openSecond = () => undefined
			mount(() => {
				const [second, setSecond] = createSignal(false)
				openSecond = () => {
					setSecond(true)
				}
				return (
					<Popover.Root defaultOpen>
						<Popover.Trigger>Outer</Popover.Trigger>
						<Popover.Content>
							<Popover.Root open={second()} onOpenChange={setSecond}>
								<Popover.Trigger>Inner</Popover.Trigger>
								<Popover.Content>Deep</Popover.Content>
							</Popover.Root>
						</Popover.Content>
					</Popover.Root>
				)
			})
			await settle()
			const first = watchers.find(watcher => !watcher.destroyed)
			openSecond()
			await settle()
			const live = watchers.filter(watcher => !watcher.destroyed)
			expect(live).toHaveLength(1)
			expect(live[0]).not.toBe(first)
		})

		it('drops the watcher while the only layer that wants close requests exits', async () => {
			const { ui, host } = mount(() => (
				<Popover.Root defaultOpen>
					<Popover.Trigger>Details</Popover.Trigger>
					<Popover.Content>
						<Popover.Close>Done</Popover.Close>
					</Popover.Content>
				</Popover.Root>
			))
			await settle()
			const finish = animateExit(slot(host, 'popover-content'))
			fireEvent.click(ui.getByRole('button', { name: 'Done', hidden: true }))
			await settle()
			expect(slot(host, 'popover-content').dataset.state).toBe('closed')
			expect(watchers.filter(watcher => !watcher.destroyed)).toHaveLength(0)
			finish()
		})

		it('drops the watcher while a modal dialog is the top layer', async () => {
			let openDialog = () => undefined
			mount(() => {
				const [open, setOpen] = createSignal(false)
				openDialog = () => {
					setOpen(true)
				}
				return (
					<Popover.Root defaultOpen>
						<Popover.Trigger>Details</Popover.Trigger>
						<Popover.Content>
							<Dialog.Root open={open()} onOpenChange={setOpen}>
								<Dialog.Content>
									<Dialog.Title>Confirm</Dialog.Title>
								</Dialog.Content>
							</Dialog.Root>
						</Popover.Content>
					</Popover.Root>
				)
			})
			await settle()
			expect(watchers.filter(watcher => !watcher.destroyed)).toHaveLength(1)
			openDialog()
			await settle()
			expect(watchers.filter(watcher => !watcher.destroyed)).toHaveLength(0)
		})

		it('leaves close requests of a modal dialog to the browser', async () => {
			mount(() => (
				<Dialog.Root defaultOpen>
					<Dialog.Content>
						<Dialog.Title>Confirm</Dialog.Title>
					</Dialog.Content>
				</Dialog.Root>
			))
			await settle()
			expect(watchers).toHaveLength(0)
		})
	})
})
