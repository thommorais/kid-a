import type { MarkdownProps } from '@journ/nude-solid/markdown'
import { render, type JSX } from '@solidjs/web'
import { fireEvent, within } from '@testing-library/dom'
import { flush } from 'solid-js'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { Chat, useChat } from './chat.jsx'
import { Message } from './message.jsx'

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
	return { host, ui }
}

describe('Message', () => {
	it('renders safe assistant markdown with code blocks and plain user text', () => {
		const { host, ui } = mount(() => (
			<>
				<Message.Root role='user' text='**plain**'>
					<Message.Content />
				</Message.Root>
				<Message.Root role='assistant' text={'**parsed**\n\n~~~ts\nlet x=1\n~~~\n\n<script>alert(1)</script>'}>
					<Message.Content />
				</Message.Root>
			</>
		))
		const [user, assistant] = [...host.querySelectorAll('[data-slot="message"]')]
		expect(user?.getAttribute('data-role')).toBe('user')
		expect(ui.getByRole('article', { name: 'assistant' })).toBe(assistant)
		expect(user?.querySelector('[data-slot="message-content"]')?.textContent).toBe('**plain**')
		expect(assistant?.querySelector('strong')?.textContent).toBe('parsed')
		expect(host.querySelector('script')).toBeNull()
		const code = assistant?.querySelector('[data-slot="code-block"]')
		expect(code?.getAttribute('data-language')).toBe('ts')
		expect(code?.querySelector('code')?.textContent).toContain('let x=1')
		expect(within(code as HTMLElement).getByRole('button', { name: 'Copy' })).toBeTruthy()
	})

	it('accepts other markdown components and renderers', () => {
		const Renderer = (props: MarkdownProps) => <section data-renderer=''>{props.children}</section>
		const { host } = mount(() => (
			<>
				<Message.Root role='assistant' text='**bold**'>
					<Message.Content components={{ strong: props => <b>{props.children}</b> }} />
				</Message.Root>
				<Message.Root role='assistant' text='raw'>
					<Message.Content markdown={Renderer} />
				</Message.Root>
			</>
		))
		expect(host.querySelector('b')?.textContent).toBe('bold')
		expect(host.querySelector('[data-renderer]')?.textContent).toBe('raw')
	})

	it('copies the message text and runs actions', async () => {
		const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
		const retry = vi.fn()
		const { ui } = mount(() => (
			<Message.Root role='assistant' text='Hello'>
				<Message.Actions>
					<Message.Copy>Copy</Message.Copy>
					<Message.Action onClick={retry}>Retry</Message.Action>
				</Message.Actions>
			</Message.Root>
		))
		fireEvent.click(ui.getByRole('button', { name: 'Copy' }))
		fireEvent.click(ui.getByRole('button', { name: 'Retry' }))
		expect(writeText).toHaveBeenCalledWith('Hello')
		expect(retry).toHaveBeenCalledOnce()
		expect(ui.getByRole('button', { name: 'Retry' }).getAttribute('type')).toBe('button')
	})

	it('leaves out the copy action when there is no text', () => {
		const { ui } = mount(() => (
			<Message.Root role='assistant'>
				<Message.Copy>Copy</Message.Copy>
			</Message.Root>
		))
		expect(ui.queryByRole('button', { name: 'Copy' })).toBeNull()
	})
})

describe('Chat', () => {
	const scrollable = (element: HTMLElement, sizes: { scrollHeight: number; clientHeight: number }) => {
		Object.defineProperty(element, 'scrollHeight', { configurable: true, value: sizes.scrollHeight })
		Object.defineProperty(element, 'clientHeight', { configurable: true, value: sizes.clientHeight })
	}

	it('labels the log and offers the latest turn after the reader scrolls away', () => {
		const Away = () => <i>{useChat().state.away ? 'away' : 'here'}</i>
		const { ui, host } = mount(() => (
			<Chat.Root>
				<Chat.Log>
					<Message.Root role='user' text='Hi'>
						<Message.Content />
					</Message.Root>
				</Chat.Log>
				<Chat.Footer>
					<Away />
					<Chat.Latest>Latest</Chat.Latest>
				</Chat.Footer>
			</Chat.Root>
		))
		const log = ui.getByRole('log', { name: 'Conversation' })
		expect(log.getAttribute('tabindex')).toBe('0')
		expect(host.querySelector('[data-slot="chat-turns"]')?.textContent).toBe('Hi')
		expect(ui.queryByRole('button', { name: 'Latest' })).toBeNull()
		scrollable(log, { scrollHeight: 1000, clientHeight: 100 })
		log.scrollTop = 0
		fireEvent.scroll(log)
		flush()
		expect(host.querySelector('i')?.textContent).toBe('away')
		fireEvent.click(ui.getByRole('button', { name: 'Latest' }))
		flush()
		expect(log.scrollTop).toBe(1000)
		expect(ui.queryByRole('button', { name: 'Latest' })).toBeNull()
	})

	it('takes a custom log label', () => {
		const { ui } = mount(() => (
			<Chat.Root>
				<Chat.Log aria-label='Support chat'>Turns</Chat.Log>
			</Chat.Root>
		))
		expect(ui.getByRole('log', { name: 'Support chat' })).toBeTruthy()
	})
})
