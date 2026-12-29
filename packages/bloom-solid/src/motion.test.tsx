import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Accordion } from './accordion.jsx'
import { Collapsible } from './collapsible.jsx'
import { ComboboxDropdown } from './combobox-dropdown.jsx'
import { Dialog } from './dialog.jsx'
import { DropdownMenu } from './dropdown-menu.jsx'
import { Popover } from './popover.jsx'

const animate = vi.hoisted(() => vi.fn())
vi.mock('animejs', () => ({ waapi: { animate } }))

type Fixture = (open: () => boolean, ref: (element: HTMLElement) => void) => JSX.Element

const fixtures = {
	accordion: (open, ref) => (
		<Accordion.Root value={open() ? ['details'] : []}>
			<Accordion.Item value='details'>
				<Accordion.Content ref={ref}>Details</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	),
	collapsible: (open, ref) => (
		<Collapsible.Root open={open()}>
			<Collapsible.Content ref={ref} />
		</Collapsible.Root>
	),
	combobox: (open, ref) => (
		<ComboboxDropdown.Root open={open()}>
			<ComboboxDropdown.Content ref={ref} />
		</ComboboxDropdown.Root>
	),
	dialog: (open, ref) => (
		<Dialog.Root open={open()}>
			<Dialog.Content ref={ref} />
		</Dialog.Root>
	),
	menu: (open, ref) => (
		<DropdownMenu.Root open={open()}>
			<DropdownMenu.Content ref={ref} />
		</DropdownMenu.Root>
	),
	popover: (open, ref) => (
		<Popover.Root open={open()}>
			<Popover.Content ref={ref} />
		</Popover.Root>
	),
} satisfies Record<string, Fixture>

const mount = (fixture: Fixture) => {
	const [open, setOpen] = createSignal(false)
	const ref = vi.fn<(element: HTMLElement) => void>()
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(() => fixture(open, ref), host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	expect(ref).toHaveBeenCalledOnce()
	const element = ref.mock.calls[0]![0]
	element.showPopover = vi.fn()
	element.hidePopover = vi.fn()
	const backdrop = vi.fn<HTMLElement['animate']>(
		() => ({ finished: new Promise<Animation>(() => undefined), cancel: vi.fn() }) as unknown as Animation,
	)
	element.animate = backdrop
	const toggle = async (next: boolean) => {
		// Wait for delivery of the state mutation to the component's observer.
		const observed = new Promise<void>(resolve => {
			const observer = new MutationObserver(() => {
				observer.disconnect()
				resolve()
			})
			observer.observe(element, { attributes: true, attributeFilter: ['data-state'] })
		})
		setOpen(next)
		flush()
		await observed
	}
	return { element, toggle, backdrop }
}

const pendingAnimation = () => {
	let finish!: () => void
	const done = new Promise<void>(resolve => {
		finish = resolve
	})
	return { animations: [], revert: vi.fn(), then: done.then.bind(done), finish }
}

it.each(Object.entries(fixtures))('animates the forwarded %s content on open and close', async (name, fixture) => {
	const enter = pendingAnimation()
	const exit = pendingAnimation()
	animate.mockReset().mockReturnValueOnce(enter).mockReturnValueOnce(exit)
	const { element, toggle, backdrop } = mount(fixture)
	Object.defineProperty(element, 'scrollHeight', { value: 80 })
	Object.defineProperty(element, 'offsetHeight', { value: 64 })
	expect(animate).not.toHaveBeenCalled()
	await toggle(true)
	expect(animate).toHaveBeenNthCalledWith(1, element, expect.objectContaining({ opacity: [0, 1] }))
	await toggle(false)
	expect(enter.revert).toHaveBeenCalledOnce()
	expect(animate).toHaveBeenNthCalledWith(2, element, expect.objectContaining({ opacity: [1, 0] }))
	enter.finish()
	await Promise.resolve()
	expect(exit.revert).not.toHaveBeenCalled()
	if (name === 'accordion' || name === 'collapsible') {
		expect(animate.mock.calls[0]?.[1]).not.toHaveProperty('height')
		expect(animate.mock.calls[0]?.[1].translateY).toEqual([-4, 0])
		expect(animate.mock.calls[1]?.[1].translateY).toEqual([0, -4])
	}
	if (name === 'dialog') {
		expect(backdrop).toHaveBeenNthCalledWith(
			1,
			{ opacity: [0, 1] },
			expect.objectContaining({ pseudoElement: '::backdrop' }),
		)
		expect(backdrop).toHaveBeenNthCalledWith(
			2,
			{ opacity: [1, 0] },
			expect.objectContaining({ pseudoElement: '::backdrop' }),
		)
	}
})

it('respects a change to reduced motion while the dialog is open', async () => {
	let reduce = false
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }))
	const enter = pendingAnimation()
	animate.mockReset().mockReturnValue(enter)
	const { toggle, backdrop, element } = mount(fixtures.dialog)
	await toggle(true)
	expect(animate).toHaveBeenCalledOnce()
	reduce = true
	await toggle(false)
	expect(element.dataset.state).toBe('closed')
	expect(enter.revert).toHaveBeenCalledOnce()
	expect(animate).toHaveBeenCalledOnce()
	expect(backdrop).toHaveBeenCalledOnce()
})
