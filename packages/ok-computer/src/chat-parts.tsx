'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import {
	useCallback,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithoutRef,
	type ComponentPropsWithRef,
	type JSX,
	type RefObject,
} from 'react'
import type { ActionProps } from './lib/button-props'

type ChatContextValue = {
	state: { away: boolean }
	actions: { latest: () => void }
	meta: {
		autoScroll: boolean
		viewport: RefObject<HTMLDivElement | null>
		/** The same as `state.away`, but current before React renders. */
		away: RefObject<boolean>
		setAway: (away: boolean) => void
	}
}
type RootProps = ComponentPropsWithRef<'div'> & {
	/** Follow new content while the reader stays at the end. Defaults to true. */
	autoScroll?: boolean
}

const [ChatContext, useChatContext] = createRequiredContext<ChatContextValue>('Chat.Root')
const useChat: () => ChatContextValue = useChatContext

const Root = ({ autoScroll = true, ...props }: RootProps): JSX.Element => {
	const [away, setAwayState] = useState(false)
	const awayNow = useRef(false)
	const viewport = useRef<HTMLDivElement>(null)
	const setAway = useCallback((next: boolean) => {
		awayNow.current = next
		setAwayState(next)
	}, [])
	const latest = useCallback(() => {
		if (!viewport.current) return
		viewport.current.scrollTop = viewport.current.scrollHeight
		setAway(false)
	}, [setAway])
	return (
		<ChatContext
			value={{ state: { away }, actions: { latest }, meta: { autoScroll, viewport, away: awayNow, setAway } }}
		>
			<div data-slot='chat' {...props} />
		</ChatContext>
	)
}

const isAtEnd = (viewport: HTMLElement) => viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= 4

/**
 * The scrolling log. A spacer under a short reply keeps the latest user turn at the top,
 * and new content follows the end until the reader scrolls away.
 */
const Log = ({ children, onScroll, ...props }: ComponentPropsWithoutRef<'div'>): JSX.Element => {
	const { actions, meta } = useChat()
	const { viewport, away, setAway } = meta
	const { latest } = actions
	const turns = useRef<HTMLDivElement>(null)
	const spacer = useRef<HTMLDivElement>(null)
	const autoScroll = useRef(meta.autoScroll)

	useLayoutEffect(() => {
		autoScroll.current = meta.autoScroll
	}, [meta.autoScroll])

	useLayoutEffect(() => {
		const log = viewport.current
		const content = turns.current
		const filler = spacer.current
		if (!log || !content || !filler) return
		let anchor: Element | undefined
		const update = () => {
			const users = content.querySelectorAll('[data-slot="message"][data-role="user"]')
			const last = users[users.length - 1]
			const fresh = last !== undefined && last !== anchor
			anchor = last
			const height = last ? content.getBoundingClientRect().bottom - last.getBoundingClientRect().top : 0
			filler.style.height = last ? `${Math.max(0, log.clientHeight - height)}px` : '0px'
			if (autoScroll.current && (fresh || !away.current)) latest()
			else setAway(!isAtEnd(log))
		}
		const mutations = new MutationObserver(update)
		mutations.observe(content, { childList: true, subtree: true, characterData: true })
		const sizes = new ResizeObserver(update)
		sizes.observe(content)
		sizes.observe(log)
		update()
		return () => {
			mutations.disconnect()
			sizes.disconnect()
		}
	}, [away, latest, setAway, viewport])

	return (
		<div
			role='log'
			aria-label='Conversation'
			// oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll region needs keyboard access
			tabIndex={0}
			data-slot='chat-log'
			{...props}
			ref={viewport}
			onScroll={event => {
				onScroll?.(event)
				setAway(!isAtEnd(event.currentTarget))
			}}
		>
			<div data-slot='chat-turns' ref={turns}>
				{children}
			</div>
			<div aria-hidden='true' data-slot='chat-spacer' ref={spacer} />
		</div>
	)
}

const Pending: Styled<'div'> = part('div', 'chat-pending')
const Footer: Styled<'div'> = part('div', 'chat-footer')

const Latest = (props: ActionProps): JSX.Element | null => {
	const { state, actions } = useChat()
	return state.away ? <Button data-slot='chat-latest' {...props} onClick={() => actions.latest()} /> : null
}

export { Footer, Latest, Log, Pending, Root, useChat }
export type { ChatContextValue, RootProps }
