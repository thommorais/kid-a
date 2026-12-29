import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { createSignal, flush } from 'solid-js'
import { describe, expect, it, onTestFinished } from 'vitest'
import { ChainOfThought, useChainOfThought } from './chain-of-thought.jsx'
import { Subagent, useSubagent } from './subagent.jsx'
import { Task, useTask } from './task.jsx'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	const ui = within(host)
	const button = (name: string | RegExp) => ui.getByRole('button', { name })
	const click = (name: string | RegExp) => {
		fireEvent.click(button(name))
		flush()
	}
	return { host, ui, button, click }
}

describe('status disclosures', () => {
	it('keeps nested disclosures mounted while a running task settles', () => {
		const [running, setRunning] = createSignal(true)
		const { button, click } = mount(() => (
			<ChainOfThought.Root defaultOpen>
				<ChainOfThought.Trigger>Steps</ChainOfThought.Trigger>
				<ChainOfThought.Content>
					<Task.Root status={running() ? 'running' : 'done'}>
						<Task.Trigger>Search</Task.Trigger>
						<Task.Content>
							<Subagent.Root status='done'>
								<Subagent.Trigger>Ran reader</Subagent.Trigger>
								<Subagent.Content>
									<Subagent.Task>Find uncovered branches</Subagent.Task>
									<Subagent.Result>The expiry path has no test.</Subagent.Result>
								</Subagent.Content>
							</Subagent.Root>
						</Task.Content>
					</Task.Root>
				</ChainOfThought.Content>
			</ChainOfThought.Root>
		))
		expect(button('Search').getAttribute('aria-expanded')).toBe('true')
		click('Ran reader')
		click('Steps')
		click('Steps')
		expect(button('Ran reader').getAttribute('aria-expanded')).toBe('true')
		setRunning(false)
		flush()
		expect(button('Search').getAttribute('aria-expanded')).toBe('false')
	})

	it('marks parts with their own status and shares it with custom parts', () => {
		const [status, setStatus] = createSignal<'running' | 'error'>('running')
		const Label = () => <span>{useTask().state.status}</span>
		const Outer = () => <i>{useChainOfThought().state.status ?? 'none'}</i>
		const { button, host } = mount(() => (
			<ChainOfThought.Root>
				<Outer />
				<Task.Root status={status()}>
					<Task.Trigger>
						<Label />
					</Task.Trigger>
					<Task.Content>Details</Task.Content>
				</Task.Root>
			</ChainOfThought.Root>
		))
		expect(button('running').getAttribute('data-status')).toBe('running')
		expect(host.querySelector('i')?.textContent).toBe('none')
		setStatus('error')
		flush()
		expect(button('error').getAttribute('data-status')).toBe('error')
		expect(host.querySelector('[data-slot="collapsible-content"]')?.getAttribute('data-status')).toBe('error')
	})

	it('gives a subagent task and result slots', () => {
		const Status = () => <b>{useSubagent().state.status}</b>
		const { host } = mount(() => (
			<Subagent.Root status='running'>
				<Subagent.Trigger>
					<Status />
				</Subagent.Trigger>
				<Subagent.Content>
					<Subagent.Task>Read the tests</Subagent.Task>
					<Subagent.Result>Done</Subagent.Result>
				</Subagent.Content>
			</Subagent.Root>
		))
		expect(host.querySelector('b')?.textContent).toBe('running')
		expect(host.querySelector('[data-slot="subagent-task"]')?.textContent).toBe('Read the tests')
		expect(host.querySelector('[data-slot="subagent-result"]')?.textContent).toBe('Done')
	})
})
