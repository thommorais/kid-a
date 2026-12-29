import type { MarkdownProps } from '@journ/nude/markdown'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Chat, useChat } from './chat'
import { Message } from './message'

describe('Message', () => {
	it('renders safe assistant markdown with code blocks and plain user text', () => {
		const { container } = render(
			<>
				<Message.Root role='user' text='**plain**'>
					<Message.Content />
				</Message.Root>
				<Message.Root role='assistant' text={'**parsed**\n\n~~~ts\nlet x=1\n~~~\n\n<script>alert(1)</script>'}>
					<Message.Content />
				</Message.Root>
			</>,
		)
		const user = screen.getByRole('article', { name: 'user' })
		const assistant = screen.getByRole('article', { name: 'assistant' })
		expect(user.getAttribute('data-role')).toBe('user')
		expect(user.querySelector('[data-slot="message-content"]')?.textContent).toBe('**plain**')
		expect(assistant.querySelector('strong')?.textContent).toBe('parsed')
		expect(container.querySelector('script')).toBeNull()
		const code = assistant.querySelector<HTMLElement>('[data-slot="code-block"]')!
		expect(code.getAttribute('data-language')).toBe('ts')
		expect(code.querySelector('code')?.textContent).toContain('let x=1')
		expect(within(code).getByRole('button', { name: 'Copy' })).toBeTruthy()
	})

	it('accepts other markdown components and renderers', () => {
		const Renderer = (props: MarkdownProps) => <section data-testid='renderer'>{props.children}</section>
		render(
			<>
				<Message.Root role='assistant' text='**bold**'>
					<Message.Content components={{ strong: props => <b data-testid='bold'>{props.children}</b> }} />
				</Message.Root>
				<Message.Root role='assistant' text='raw'>
					<Message.Content markdown={Renderer} />
				</Message.Root>
			</>,
		)
		expect(screen.getByTestId('bold').textContent).toBe('bold')
		expect(screen.getByTestId('renderer').textContent).toBe('raw')
	})

	it('copies the message text and runs actions', async () => {
		const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
		const retry = vi.fn()
		render(
			<Message.Root role='assistant' text='Hello'>
				<Message.Actions>
					<Message.Copy>Copy</Message.Copy>
					<Message.Action onClick={retry}>Retry</Message.Action>
				</Message.Actions>
			</Message.Root>,
		)
		await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Copy' })))
		fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
		expect(writeText).toHaveBeenCalledWith('Hello')
		expect(retry).toHaveBeenCalledOnce()
		expect(screen.getByRole('button', { name: 'Retry' }).getAttribute('type')).toBe('button')
	})

	it('leaves out the copy action when there is no text', () => {
		render(
			<Message.Root role='assistant'>
				<Message.Copy>Copy</Message.Copy>
			</Message.Root>,
		)
		expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull()
	})
})

describe('Chat', () => {
	const resize = (element: HTMLElement, sizes: { scrollHeight: number; clientHeight: number }) => {
		for (const [name, value] of Object.entries(sizes))
			Object.defineProperty(element, name, { configurable: true, value })
	}
	const Away = () => <i data-testid='away'>{useChat().state.away ? 'away' : 'here'}</i>
	const chat = (texts: readonly string[], autoScroll?: boolean) => (
		<Chat.Root autoScroll={autoScroll}>
			<Chat.Log>
				{texts.map(text => (
					<p key={text}>{text}</p>
				))}
			</Chat.Log>
			<Chat.Footer>
				<Away />
				<Chat.Latest>Latest</Chat.Latest>
			</Chat.Footer>
		</Chat.Root>
	)
	const log = () => screen.getByRole('log', { name: 'Conversation' })
	const scrollTo = (top: number) => {
		log().scrollTop = top
		fireEvent.scroll(log())
	}

	it('offers the latest turn after the reader scrolls away', () => {
		const { container } = render(chat(['Hi']))
		expect(log().getAttribute('tabindex')).toBe('0')
		expect(container.querySelector('[data-slot="chat-turns"]')?.textContent).toBe('Hi')
		expect(screen.queryByRole('button', { name: 'Latest' })).toBeNull()
		resize(log(), { scrollHeight: 1000, clientHeight: 100 })
		scrollTo(0)
		expect(screen.getByTestId('away').textContent).toBe('away')
		fireEvent.click(screen.getByRole('button', { name: 'Latest' }))
		expect(log().scrollTop).toBe(1000)
		expect(screen.queryByRole('button', { name: 'Latest' })).toBeNull()
	})

	it('follows new content until the reader scrolls away', async () => {
		const { rerender } = render(chat(['One']))
		resize(log(), { scrollHeight: 500, clientHeight: 100 })
		rerender(chat(['One', 'Two']))
		await waitFor(() => expect(log().scrollTop).toBe(500))
		scrollTo(100)
		resize(log(), { scrollHeight: 900, clientHeight: 100 })
		rerender(chat(['One', 'Two', 'Three']))
		await act(async () => void (await new Promise(resolve => setTimeout(resolve, 20))))
		expect(log().scrollTop).toBe(100)
		expect(screen.getByTestId('away').textContent).toBe('away')
	})

	it('does not pull the reader back when a token lands right after the scroll', async () => {
		const { container } = render(chat(['One']))
		resize(log(), { scrollHeight: 500, clientHeight: 100 })
		await act(async () => {
			log().scrollTop = 100
			log().dispatchEvent(new Event('scroll'))
			container.querySelector('[data-slot="chat-turns"]')!.append('token')
			await Promise.resolve()
		})
		expect(log().scrollTop).toBe(100)
		expect(screen.getByTestId('away').textContent).toBe('away')
	})

	it('stays in place without autoScroll and says there is more', async () => {
		const { rerender } = render(chat(['One'], false))
		resize(log(), { scrollHeight: 500, clientHeight: 100 })
		rerender(chat(['One', 'Two'], false))
		await waitFor(() => expect(screen.getByTestId('away').textContent).toBe('away'))
		expect(log().scrollTop).toBe(0)
	})

	it('takes a custom log label', () => {
		render(
			<Chat.Root>
				<Chat.Log aria-label='Support chat'>Turns</Chat.Log>
			</Chat.Root>,
		)
		expect(screen.getByRole('log', { name: 'Support chat' })).toBeTruthy()
	})
})
