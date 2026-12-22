import { Button, type ButtonProps } from '@journ/nude-solid/button'
import { part } from '@journ/nude-solid/part'
import type { JSX } from '@solidjs/web'
import { createSignal, omit, onSettled, Show } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'

type ChatContextValue = {
	state: { readonly away: boolean }
	actions: { latest: () => void }
	meta: { readonly autoScroll: boolean; attach: (viewport: HTMLElement) => void; setAway: (away: boolean) => void }
}
type ChatProps = JSX.HTMLAttributes<HTMLDivElement> & {
	/** Follow new content while the reader stays at the end. Defaults to true. */
	autoScroll?: boolean
}

const { Provider, use: useChat } = createPartContext<ChatContextValue>()

const Root = (props: ChatProps): JSX.Element => {
	const [away, setAway] = createSignal(false)
	let viewport: HTMLElement | undefined
	return (
		<Provider
			state={{
				get away() {
					return away()
				},
			}}
			actions={{
				latest: () => {
					if (!viewport) return
					viewport.scrollTop = viewport.scrollHeight
					setAway(false)
				},
			}}
			meta={{
				get autoScroll() {
					return props.autoScroll ?? true
				},
				attach: element => {
					viewport = element
				},
				setAway,
			}}
		>
			<div {...omit(props, 'autoScroll')} data-slot='chat' />
		</Provider>
	)
}

/**
 * The scrolling log. A spacer under a short reply keeps the latest user turn at the top,
 * and new content follows the end until the reader scrolls away.
 */
const Log = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const context = useChat()
	let viewport: HTMLDivElement | undefined
	let content: HTMLDivElement | undefined
	let spacer: HTMLDivElement | undefined
	const atEnd = () => !viewport || viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= 4
	onSettled(() => {
		if (!viewport || !content || !spacer) return
		let anchor: Element | undefined
		const update = () => {
			if (!viewport || !content || !spacer) return
			const users = content.querySelectorAll('[data-slot="message"][data-role="user"]')
			const last = users[users.length - 1]
			const fresh = last && last !== anchor
			anchor = last
			const height = last ? content.getBoundingClientRect().bottom - last.getBoundingClientRect().top : 0
			spacer.style.height = last ? `${Math.max(0, viewport.clientHeight - height)}px` : '0px'
			if (context.meta.autoScroll && (fresh || !context.state.away)) context.actions.latest()
			else context.meta.setAway(!atEnd())
		}
		const mutations = new MutationObserver(update)
		mutations.observe(content, { childList: true, subtree: true, characterData: true })
		const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update)
		sizes?.observe(content)
		sizes?.observe(viewport)
		update()
		return () => {
			mutations.disconnect()
			sizes?.disconnect()
		}
	})
	return (
		<div
			{...omit(props, 'children')}
			role='log'
			aria-label={props['aria-label'] ?? 'Conversation'}
			tabindex={0}
			data-slot='chat-log'
			ref={element => {
				viewport = element
				context.meta.attach(element)
			}}
			onScroll={() => context.meta.setAway(!atEnd())}
		>
			<div
				data-slot='chat-turns'
				ref={element => {
					content = element
				}}
			>
				{props.children}
			</div>
			<div
				aria-hidden='true'
				data-slot='chat-spacer'
				ref={element => {
					spacer = element
				}}
			/>
		</div>
	)
}

const Latest = (props: Omit<ButtonProps, 'onClick'>): JSX.Element => {
	const context = useChat()
	return (
		<Show when={context.state.away}>
			<Button {...props} data-slot='chat-latest' onClick={() => context.actions.latest()} />
		</Show>
	)
}

const Chat = { Root, Provider, Log, Pending: part('div', 'chat-pending'), Footer: part('div', 'chat-footer'), Latest }

export { Chat, useChat }
export type { ChatContextValue, ChatProps }
