import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush } from 'solid-js'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { Reasoning, useReasoning } from './reasoning.jsx'
import { Trace, useTraceLine } from './trace.jsx'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	return { host, ui: within(host) }
}

const click = (element: HTMLElement) => {
	fireEvent.click(element)
	flush()
}

describe('Trace', () => {
	it('renders a status line with slots and a spoken status', () => {
		const { host } = mount(() => (
			<Trace.Root>
				<Trace.Line status='running'>
					<Trace.Mark>◉</Trace.Mark>
					<Trace.Title>Read src/session.ts</Trace.Title>
					<Trace.Description>2 files</Trace.Description>
				</Trace.Line>
			</Trace.Root>
		))
		const line = host.querySelector('[data-slot="trace-line"]')!
		expect(host.querySelector('[data-slot="trace"]')?.contains(line)).toBe(true)
		expect(line.getAttribute('data-status')).toBe('running')
		expect(line.querySelector('[data-slot="trace-mark"]')?.getAttribute('aria-hidden')).toBe('true')
		expect(line.querySelector('[data-slot="trace-status"]')?.textContent).toBe('running')
		expect(line.querySelector('[data-slot="trace-title"]')?.textContent).toBe('Read src/session.ts')
		expect(line.querySelector('[data-slot="trace-description"]')?.textContent).toBe('2 files')
	})

	it('shares the line status with custom parts', () => {
		const [status, setStatus] = createSignal<'running' | 'done'>('running')
		const Glyph = () => <i>{useTraceLine().state.status}</i>
		const { host } = mount(() => (
			<Trace.Line status={status()}>
				<Glyph />
			</Trace.Line>
		))
		expect(host.querySelector('i')?.textContent).toBe('running')
		setStatus('done')
		flush()
		expect(host.querySelector('i')?.textContent).toBe('done')
	})

	it('omits the spoken status when a line has none', () => {
		const { host } = mount(() => (
			<Trace.Line>
				<Trace.Title>Note</Trace.Title>
			</Trace.Line>
		))
		expect(host.querySelector('[data-slot="trace-line"]')?.hasAttribute('data-status')).toBe(false)
		expect(host.querySelector('[data-slot="trace-status"]')).toBeNull()
	})

	it('follows autoOpen until the reader opens or closes it', () => {
		const [running, setRunning] = createSignal(true)
		const { ui } = mount(() => (
			<Trace.Disclosure autoOpen={running()}>
				<Trace.Trigger>Task</Trace.Trigger>
				<Trace.Content>Details</Trace.Content>
			</Trace.Disclosure>
		))
		const trigger = ui.getByRole('button', { name: 'Task' })
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		setRunning(false)
		flush()
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
		click(trigger)
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		setRunning(true)
		flush()
		setRunning(false)
		flush()
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
	})

	it('starts from defaultOpen and reports changes', () => {
		const onOpenChange = vi.fn()
		const { ui } = mount(() => (
			<Trace.Disclosure defaultOpen onOpenChange={onOpenChange}>
				<Trace.Trigger>Task</Trace.Trigger>
				<Trace.Content>Details</Trace.Content>
			</Trace.Disclosure>
		))
		const trigger = ui.getByRole('button', { name: 'Task' })
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		click(trigger)
		expect(onOpenChange).toHaveBeenCalledWith(false)
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
	})

	it('stays on a controlled open value', () => {
		const onOpenChange = vi.fn()
		const { ui } = mount(() => (
			<Trace.Disclosure open={false} autoOpen onOpenChange={onOpenChange}>
				<Trace.Trigger>Task</Trace.Trigger>
				<Trace.Content>Details</Trace.Content>
			</Trace.Disclosure>
		))
		const trigger = ui.getByRole('button', { name: 'Task' })
		click(trigger)
		expect(onOpenChange).toHaveBeenCalledWith(true)
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
	})
})

describe('Reasoning', () => {
	it('opens while streaming and closes when the thought ends', () => {
		const [streaming, setStreaming] = createSignal(true)
		const { ui } = mount(() => (
			<Reasoning.Root streaming={streaming()} duration={3}>
				<Reasoning.Trigger>Thinking</Reasoning.Trigger>
				<Reasoning.Content>Reading the code</Reasoning.Content>
			</Reasoning.Root>
		))
		const trigger = ui.getByRole('button', { name: 'Thinking' })
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		expect(trigger.getAttribute('data-slot')).toBe('collapsible-trigger')
		expect(trigger.hasAttribute('data-streaming')).toBe(true)
		setStreaming(false)
		flush()
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
		expect(trigger.hasAttribute('data-streaming')).toBe(false)
		expect(ui.getByText('Reading the code').closest('[data-slot="collapsible-content"]')).not.toBeNull()
	})

	it('shares streaming and duration with custom parts', () => {
		const [streaming, setStreaming] = createSignal(true)
		const Label = () => {
			const reasoning = useReasoning()
			return <span>{reasoning.state.streaming ? 'Thinking' : 'Thought for ' + reasoning.state.duration + 's'}</span>
		}
		const { ui } = mount(() => (
			<Reasoning.Root streaming={streaming()} duration={4}>
				<Label />
			</Reasoning.Root>
		))
		expect(ui.getByText('Thinking')).toBeTruthy()
		setStreaming(false)
		flush()
		expect(ui.getByText('Thought for 4s')).toBeTruthy()
	})

	it('keeps the reader choice after the stream ends', () => {
		const [streaming, setStreaming] = createSignal(true)
		const { ui } = mount(() => (
			<Reasoning.Root streaming={streaming()}>
				<Reasoning.Trigger>Thinking</Reasoning.Trigger>
				<Reasoning.Content>Notes</Reasoning.Content>
			</Reasoning.Root>
		))
		const trigger = ui.getByRole('button', { name: 'Thinking' })
		click(trigger)
		click(trigger)
		setStreaming(false)
		flush()
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
	})
})
