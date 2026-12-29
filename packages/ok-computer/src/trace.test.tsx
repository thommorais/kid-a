import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Reasoning, useReasoning } from './reasoning'
import { Trace, useTraceLine } from './trace'

const expanded = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-expanded')
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('Trace', () => {
	it('renders a status line with slots and a spoken status', () => {
		const { container } = render(
			<Trace.Root>
				<Trace.Line status='running'>
					<Trace.Mark>◉</Trace.Mark>
					<Trace.Title>Read src/session.ts</Trace.Title>
					<Trace.Description>2 files</Trace.Description>
				</Trace.Line>
			</Trace.Root>,
		)
		const line = container.querySelector('[data-slot="trace-line"]')!
		expect(container.querySelector('[data-slot="trace"]')?.contains(line)).toBe(true)
		expect(line.getAttribute('data-status')).toBe('running')
		expect(line.querySelector('[data-slot="trace-mark"]')?.getAttribute('aria-hidden')).toBe('true')
		expect(line.querySelector('[data-slot="trace-status"]')?.textContent).toBe('running')
		expect(line.querySelector('[data-slot="trace-title"]')?.textContent).toBe('Read src/session.ts')
		expect(line.querySelector('[data-slot="trace-description"]')?.textContent).toBe('2 files')
	})

	it('shares the line status with custom parts', () => {
		const Glyph = () => <i data-testid='glyph'>{useTraceLine().state.status}</i>
		const line = (status: 'running' | 'done') => (
			<Trace.Line status={status}>
				<Glyph />
			</Trace.Line>
		)
		const { rerender } = render(line('running'))
		expect(screen.getByTestId('glyph').textContent).toBe('running')
		rerender(line('done'))
		expect(screen.getByTestId('glyph').textContent).toBe('done')
	})

	it('omits the spoken status when a line has none', () => {
		const { container } = render(
			<Trace.Line>
				<Trace.Title>Note</Trace.Title>
			</Trace.Line>,
		)
		expect(container.querySelector('[data-slot="trace-line"]')?.hasAttribute('data-status')).toBe(false)
		expect(container.querySelector('[data-slot="trace-status"]')).toBeNull()
	})

	it('follows autoOpen until the reader opens or closes it', () => {
		const task = (running: boolean) => (
			<Trace.Disclosure autoOpen={running}>
				<Trace.Trigger>Task</Trace.Trigger>
				<Trace.Content>Details</Trace.Content>
			</Trace.Disclosure>
		)
		const { rerender } = render(task(true))
		expect(expanded('Task')).toBe('true')
		rerender(task(false))
		expect(expanded('Task')).toBe('false')
		press('Task')
		expect(expanded('Task')).toBe('true')
		rerender(task(true))
		rerender(task(false))
		expect(expanded('Task')).toBe('true')
	})

	it('starts from defaultOpen and reports changes', () => {
		const onOpenChange = vi.fn()
		render(
			<Trace.Disclosure defaultOpen onOpenChange={onOpenChange}>
				<Trace.Trigger>Task</Trace.Trigger>
				<Trace.Content>Details</Trace.Content>
			</Trace.Disclosure>,
		)
		expect(expanded('Task')).toBe('true')
		press('Task')
		expect(onOpenChange).toHaveBeenCalledWith(false)
		expect(expanded('Task')).toBe('false')
	})

	it('stays on a controlled open value', () => {
		const onOpenChange = vi.fn()
		render(
			<Trace.Disclosure open={false} autoOpen onOpenChange={onOpenChange}>
				<Trace.Trigger>Task</Trace.Trigger>
				<Trace.Content>Details</Trace.Content>
			</Trace.Disclosure>,
		)
		press('Task')
		expect(onOpenChange).toHaveBeenCalledWith(true)
		expect(expanded('Task')).toBe('false')
	})
})

describe('Reasoning', () => {
	const thought = (streaming: boolean) => (
		<Reasoning.Root streaming={streaming} duration={3}>
			<Reasoning.Trigger>Thinking</Reasoning.Trigger>
			<Reasoning.Content>Reading the code</Reasoning.Content>
		</Reasoning.Root>
	)

	it('opens while streaming and closes when the thought ends', () => {
		const { rerender } = render(thought(true))
		const trigger = screen.getByRole('button', { name: 'Thinking' })
		const content = screen.getByText('Reading the code')
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		expect(trigger.getAttribute('data-slot')).toBe('collapsible-trigger')
		expect(trigger.hasAttribute('data-streaming')).toBe(true)
		expect(content.getAttribute('data-slot')).toBe('collapsible-content')
		expect(content.hasAttribute('data-streaming')).toBe(true)
		rerender(thought(false))
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
		expect(trigger.hasAttribute('data-streaming')).toBe(false)
	})

	it('keeps the reader choice after the stream ends', () => {
		const { rerender } = render(thought(true))
		press('Thinking')
		press('Thinking')
		rerender(thought(false))
		expect(expanded('Thinking')).toBe('true')
	})

	it('shares streaming and duration with custom parts', () => {
		const Label = () => {
			const { state } = useReasoning()
			return <span>{state.streaming ? 'Working' : `Thought for ${state.duration}s`}</span>
		}
		const { rerender } = render(
			<Reasoning.Root streaming duration={4}>
				<Label />
			</Reasoning.Root>,
		)
		expect(screen.getByText('Working')).toBeTruthy()
		rerender(
			<Reasoning.Root duration={4}>
				<Label />
			</Reasoning.Root>,
		)
		expect(screen.getByText('Thought for 4s')).toBeTruthy()
	})
})
