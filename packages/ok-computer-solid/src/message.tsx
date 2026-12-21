import { Markdown, type MarkdownComponents } from '@journ/nude-solid/markdown'
import type { JSX } from '@solidjs/web'
import { Show } from 'solid-js'
import { LegacyCodeBlock as CodeBlock, LegacyCopyButton as CopyButton } from './lib/legacy-code.jsx'

const components: MarkdownComponents = {
	pre: props => {
		const element = props.node.children[0]
		if (element?.type !== 'element' || element.tagName !== 'code') return <pre>{props.children}</pre>
		const text = element.children
			.map(part => (part.type === 'text' ? part.value : ''))
			.join('')
			.replace(/\n$/, '')
		const language = String(element.properties.className ?? '').match(/language-([\w+#.-]+)/)?.[1]
		return <CodeBlock code={text} language={language} />
	},
}
export type MessageProps = {
	role: 'user' | 'assistant' | 'system'
	text?: string
	class?: string
	children?: JSX.Element
	actions?: JSX.Element
	copyable?: boolean
	onRetry?: () => void
}
export const Message = (props: MessageProps): JSX.Element => (
	<article data-slot='ok-message' class={props.class} data-role={props.role} aria-label={props.role}>
		{props.children}
		<Show when={!!props.text}>
			<Show when={props.role === 'assistant'} fallback={<div class='ok-bubble'>{props.text}</div>}>
				<Markdown components={components} skipHtml>
					{props.text}
				</Markdown>
			</Show>
		</Show>
		<div class='ok-actions'>
			<Show when={(props.copyable ?? props.role === 'assistant') && props.text}>
				<CopyButton text={props.text ?? ''} />
			</Show>
			<Show when={props.onRetry}>
				<button type='button' class='ok-action' onClick={() => props.onRetry?.()}>
					Retry
				</button>
			</Show>
			{props.actions}
		</div>
	</article>
)
