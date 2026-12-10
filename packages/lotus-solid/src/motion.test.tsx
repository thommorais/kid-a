import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Accordion } from './accordion.jsx'
import { Collapsible } from './collapsible.jsx'
import { ComboboxDropdown } from './combobox-dropdown.jsx'
import { Dialog } from './dialog.jsx'

type Fixture = (open: () => boolean, ref: (node: HTMLElement) => void) => JSX.Element

const fixtures = {
	accordion: (open, ref) => (
		<Accordion.Root value={open() ? ['item'] : []}>
			<Accordion.Item value='item'>
				<Accordion.Content ref={ref} />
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
} satisfies Record<string, Fixture>

const mount = (fixture: Fixture) => {
	const animate = vi.fn<HTMLElement['animate']>(
		() =>
			({
				finished: Promise.resolve(),
				cancel: vi.fn(),
				commitStyles: vi.fn(),
			}) as unknown as Animation,
	)
	const [open, setOpen] = createSignal(false)
	const ref = vi.fn((node: HTMLElement) => {
		node.animate = animate
		node.showPopover = vi.fn()
		node.hidePopover = vi.fn()
		Object.defineProperty(node, 'scrollHeight', { value: 80 })
		Object.defineProperty(node, 'offsetHeight', { value: 64 })
	})
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(() => fixture(open, ref), host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	const element = ref.mock.calls[0]![0]
	const toggle = async (next: boolean) => {
		// Both the component observer and this observer receive the state change.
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
	return { element, animate, toggle }
}

const disclosure = (name: string) => name === 'accordion' || name === 'collapsible'

const keyframeKeys = (animate: ReturnType<typeof vi.fn<HTMLElement['animate']>>) =>
	animate.mock.calls.flatMap(([keyframes]) => Object.keys(keyframes ?? {}))

it.each(Object.entries(fixtures))('animates %s content in both directions', async (name, fixture) => {
	const { animate, toggle } = mount(fixture)
	expect(animate).not.toHaveBeenCalled()
	await toggle(true)
	const enterDuration = disclosure(name) ? 120 : 200
	expect(animate).toHaveBeenCalledWith({ opacity: ['0', '1'] }, expect.objectContaining({ duration: enterDuration }))
	if (disclosure(name)) {
		expect(keyframeKeys(animate)).not.toContain('height')
		expect(animate).toHaveBeenCalledWith({ '--translateY': ['-4px', '0px'] }, expect.anything())
	}
	if (name === 'dialog') {
		expect(animate).toHaveBeenCalledWith({ scale: ['0.85', '1'] }, expect.anything())
		expect(animate).toHaveBeenCalledWith({ opacity: [0, 1] }, expect.objectContaining({ pseudoElement: '::backdrop' }))
	}
	animate.mockClear()
	await toggle(false)
	const exitDuration = disclosure(name) ? 100 : 150
	expect(animate).toHaveBeenCalledWith({ opacity: ['1', '0'] }, expect.objectContaining({ duration: exitDuration }))
	if (disclosure(name)) {
		expect(keyframeKeys(animate)).not.toContain('height')
		expect(animate).toHaveBeenCalledWith({ '--translateY': ['0px', '-4px'] }, expect.anything())
	}
	if (name === 'dialog') {
		expect(animate).toHaveBeenCalledWith({ opacity: [1, 0] }, expect.objectContaining({ pseudoElement: '::backdrop' }))
	}
})

it('opens and closes a dialog without animating when reduced motion is requested', async () => {
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(prefers-reduced-motion: reduce)' }))
	const { element, animate, toggle } = mount(fixtures.dialog)
	await toggle(true)
	expect(element.dataset.state).toBe('open')
	await toggle(false)
	expect(element.dataset.state).toBe('closed')
	expect(animate).not.toHaveBeenCalled()
})
