import type { JSX } from '@solidjs/web'
import { createSignal, onSettled, Show } from 'solid-js'

export type ChatProps = {
	children: JSX.Element
	footer?: JSX.Element
	class?: string
	label?: string
	autoScroll?: boolean
}
export const Chat = (props: ChatProps): JSX.Element => {
	let viewport: HTMLDivElement
	let content: HTMLDivElement
	let spacer: HTMLDivElement
	const [away, setAway] = createSignal(false)
	const atEnd = () => viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= 4
	const latest = () => {
		viewport.scrollTop = viewport.scrollHeight
		setAway(false)
	}
	onSettled(() => {
		let anchor: Element | undefined
		const update = () => {
			const users = content.querySelectorAll('[data-slot="ok-message"][data-role="user"]')
			const last = users[users.length - 1]
			const fresh = last && last !== anchor
			anchor = last
			// Reserve space under a short reply so its user turn sits at the top.
			const height = last ? content.getBoundingClientRect().bottom - last.getBoundingClientRect().top : 0
			spacer.style.height = last ? Math.max(0, viewport.clientHeight - height) + 'px' : '0px'
			if (props.autoScroll !== false && (fresh || !away())) latest()
			else setAway(!atEnd())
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
		<div data-slot='ok-chat' class={props.class}>
			<div
				class='ok-log'
				role='log'
				aria-label={props.label ?? 'Conversation'}
				tabindex={0}
				ref={el => {
					viewport = el
				}}
				onScroll={() => setAway(!atEnd())}
			>
				<div
					class='ok-turns'
					ref={el => {
						content = el
					}}
				>
					{props.children}
				</div>
				<div
					aria-hidden='true'
					ref={el => {
						spacer = el
					}}
				/>
			</div>
			<div class='ok-footer'>
				<Show when={away()}>
					<button type='button' class='ok-chip ok-jump' onClick={latest}>
						↓ Latest
					</button>
				</Show>
				{props.footer}
			</div>
		</div>
	)
}
