import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Accordion } from './accordion.jsx'
import { Collapsible } from './collapsible.jsx'
import { ComboboxDropdown } from './combobox-dropdown.jsx'
import { Dialog } from './dialog.jsx'
import { Drawer } from './drawer.jsx'
import { DropdownMenu } from './dropdown-menu.jsx'
import { Popover } from './popover.jsx'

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
	drawer: (open, ref) => (
		<Drawer.Root open={open()}>
			<Drawer.Content side='right' ref={ref} />
		</Drawer.Root>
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
	const animate = vi.fn<HTMLElement['animate']>(
		() => ({ finished: new Promise<Animation>(() => undefined), cancel: vi.fn() }) as unknown as Animation,
	)
	element.animate = animate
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
	return { element, toggle, animate }
}

const reveal = {
	frames: { opacity: [0, 1], transform: ['translate(0px, -4px)', 'translate(0px, 0px)'] },
	enter: 120,
	exit: 100,
}
const scale = (from: number, enter: number, exit: number) => ({
	frames: { opacity: [0, 1], scale: [from, 1] },
	enter,
	exit,
})
const pop = scale(0.96, 200, 150)
const expected = {
	accordion: reveal,
	collapsible: reveal,
	combobox: pop,
	dialog: scale(0.97, 100, 100),
	drawer: { frames: { transform: ['translate(100%, 0px)', 'translate(0%, 0px)'] }, enter: 500, exit: 500 },
	menu: pop,
	popover: pop,
} satisfies Record<keyof typeof fixtures, unknown>

it.each(Object.keys(fixtures) as (keyof typeof fixtures)[])('animates %s content in both directions', async name => {
	const { animate, toggle } = mount(fixtures[name])
	const { frames, enter, exit } = expected[name]
	const reverse = Object.fromEntries(Object.entries(frames).map(([key, values]) => [key, [...values].reverse()]))
	expect(animate).not.toHaveBeenCalled()
	await toggle(true)
	expect(animate).toHaveBeenNthCalledWith(1, frames, expect.objectContaining({ duration: enter }))
	if (name === 'dialog' || name === 'drawer') {
		expect(animate).toHaveBeenNthCalledWith(
			2,
			{ opacity: [0, 1] },
			expect.objectContaining({ pseudoElement: '::backdrop', duration: name === 'drawer' ? 500 : 200 }),
		)
	}
	const running = animate.mock.results.map(result => result.value)
	animate.mockClear()
	await toggle(false)
	for (const motion of running) expect(motion.cancel).toHaveBeenCalledOnce()
	expect(animate).toHaveBeenNthCalledWith(1, reverse, expect.objectContaining({ duration: exit, fill: 'both' }))
	if (name === 'dialog' || name === 'drawer') {
		expect(animate).toHaveBeenNthCalledWith(
			2,
			{ opacity: [1, 0] },
			expect.objectContaining({ pseudoElement: '::backdrop' }),
		)
	}
})

it('respects a change to reduced motion while the dialog is open', async () => {
	let reduce = false
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }))
	const { toggle, animate, element } = mount(fixtures.dialog)
	await toggle(true)
	expect(animate).toHaveBeenCalledTimes(2)
	reduce = true
	await toggle(false)
	expect(element.dataset.state).toBe('closed')
	for (const result of animate.mock.results) expect(result.value.cancel).toHaveBeenCalledOnce()
	expect(animate).toHaveBeenCalledTimes(2)
})
