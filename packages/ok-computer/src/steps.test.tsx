import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ChainOfThought, useChainOfThought } from './chain-of-thought'
import { Subagent, useSubagent } from './subagent'
import { Task, useTask } from './task'

const button = (name: string) => screen.getByRole('button', { name })

describe('status disclosures', () => {
	it('follows its own status and leaves nested ones alone', () => {
		const steps = (running: boolean) => (
			<ChainOfThought.Root status={running ? 'running' : 'done'} defaultOpen>
				<ChainOfThought.Trigger>Steps</ChainOfThought.Trigger>
				<ChainOfThought.Content>
					<Task.Root status={running ? 'running' : 'done'}>
						<Task.Trigger>Search</Task.Trigger>
						<Task.Content>Files</Task.Content>
					</Task.Root>
					<Subagent.Root status='done'>
						<Subagent.Trigger>Ran reader</Subagent.Trigger>
						<Subagent.Content>Notes</Subagent.Content>
					</Subagent.Root>
				</ChainOfThought.Content>
			</ChainOfThought.Root>
		)
		const { rerender } = render(steps(true))
		expect(button('Search').getAttribute('aria-expanded')).toBe('true')
		fireEvent.click(button('Ran reader'))
		rerender(steps(false))
		expect(button('Steps').getAttribute('aria-expanded')).toBe('true')
		expect(button('Search').getAttribute('aria-expanded')).toBe('false')
		expect(button('Ran reader').getAttribute('aria-expanded')).toBe('true')
	})

	it('marks parts with their own status and shares it with custom parts', () => {
		const Label = () => <span>{useTask().state.status}</span>
		const Outer = () => <i data-testid='outer'>{useChainOfThought().state.status ?? 'none'}</i>
		const { container } = render(
			<ChainOfThought.Root>
				<Outer />
				<Task.Root status='error' defaultOpen>
					<Task.Trigger>
						<Label />
					</Task.Trigger>
					<Task.Content>Details</Task.Content>
				</Task.Root>
			</ChainOfThought.Root>,
		)
		expect(button('error').getAttribute('data-status')).toBe('error')
		expect(screen.getByTestId('outer').textContent).toBe('none')
		expect(container.querySelector('[data-slot="collapsible-content"]')?.getAttribute('data-status')).toBe('error')
	})

	it('gives a subagent task and result slots', () => {
		const Status = () => <b data-testid='status'>{useSubagent().state.status}</b>
		const { container } = render(
			<Subagent.Root status='running'>
				<Subagent.Trigger>
					<Status />
				</Subagent.Trigger>
				<Subagent.Content>
					<Subagent.Task>Read the tests</Subagent.Task>
					<Subagent.Result>Done</Subagent.Result>
				</Subagent.Content>
			</Subagent.Root>,
		)
		expect(screen.getByTestId('status').textContent).toBe('running')
		expect(container.querySelector('[data-slot="subagent-task"]')?.textContent).toBe('Read the tests')
		expect(container.querySelector('[data-slot="subagent-result"]')?.textContent).toBe('Done')
	})
})
