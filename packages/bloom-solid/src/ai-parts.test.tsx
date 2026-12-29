import { render, type JSX } from '@solidjs/web'
import { within } from '@testing-library/dom'
import { flush } from 'solid-js'
import { describe, expect, it, onTestFinished } from 'vitest'
import { Chat } from './chat.jsx'
import { Context } from './context.jsx'

const mount = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	document.body.append(host)
	const dispose = render(component, host)
	onTestFinished(() => {
		dispose()
		host.remove()
	})
	flush()
	return within(host)
}

describe('Context.Trigger', () => {
	it('says what its default percent measures', () => {
		const ui = mount(() => (
			<Context.Root used={21} limit={100}>
				<Context.Trigger />
			</Context.Root>
		))
		expect(ui.getByRole('button', { name: '21% context used' }).textContent).toBe('21%')
	})

	it('takes its name from custom children', () => {
		const ui = mount(() => (
			<Context.Root used={21} limit={100}>
				<Context.Trigger>21k tokens</Context.Trigger>
			</Context.Root>
		))
		expect(ui.getByRole('button', { name: '21k tokens' })).toBeTruthy()
	})
})

describe('Chat.Pending', () => {
	it('announces a running reply with a default label', () => {
		const ui = mount(() => (
			<Chat.Root>
				<Chat.Log>
					<Chat.Pending />
				</Chat.Log>
			</Chat.Root>
		))
		const pending = ui.getByRole('log').querySelector('[data-slot="chat-pending"]')
		expect(pending?.querySelector('[data-slot="trace-status"]')?.textContent).toBe('running')
		expect(pending?.querySelector('[data-slot="trace-title"]')?.textContent).toBe('Thinking…')
	})

	it('takes another label', () => {
		const ui = mount(() => <Chat.Pending>Searching the docs</Chat.Pending>)
		expect(ui.getByText('Searching the docs')).toBeTruthy()
		expect(ui.queryByText('Thinking…')).toBeNull()
	})
})
